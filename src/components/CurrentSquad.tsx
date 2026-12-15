import { useState, type CSSProperties } from "react";
import { useQueries } from "@tanstack/react-query";
import {
  matchDetailQueryOptions,
  useSpidNameMap,
} from "@/hooks/useUserMatches";
import {
  DEFAULT_POSITION_CONFIG,
  POSITION_GRID_MAP,
  getPositionColorClass,
} from "@/constants/position";
import { PlayerImage } from "./PlayerImage";
import { HalfPitch } from "./FieldLayout";
import { isStarter, shortName } from "@/utils/player";
import { formatKstDate } from "@/utils/date";
import type { Player } from "@/types/nexon";
import { PlayerDetailDialog, type PlayerDetail } from "./PlayerDetailDialog";

interface CurrentSquadProps {
  matchIds: string[];
  ouid: string;
  sppositionMap?: Record<number, string>;
}

interface PlayerSummary {
  apps: number;
  avgRating: number;
  goals: number;
  assists: number;
}

// 넥슨 Open API 에는 "현재 스쿼드" 조회가 없어서,
// 가장 최근 경기에 출전한 라인업을 현재 스쿼드로 보고
// 최근 경기들에서 같은 선수(spId)의 평균 평점·공격포인트를 함께 보여준다
export function CurrentSquad({
  matchIds,
  ouid,
  sppositionMap,
}: CurrentSquadProps) {
  const spidNameMap = useSpidNameMap();
  const [detail, setDetail] = useState<PlayerDetail | null>(null);

  // MatchItem·RecentForm 과 같은 queryKey 라 캐시를 공유
  const results = useQueries({
    queries: matchIds.map((id) => matchDetailQueryOptions(id)),
  });

  // 최대 20경기라 매 렌더 계산해도 가벼움
  // matchIds 는 최신순 → 내 정보가 있는 첫 경기가 가장 최근 라인업
  const latest = (() => {
    for (const { data } of results) {
      const mine = data?.matchInfo.find((m) => m.ouid === ouid);
      if (mine && mine.player.length > 0) {
        return { players: mine.player, matchDate: data!.matchDate };
      }
    }
    return null;
  })();

  const summaryMap = (() => {
    const acc: Record<
      number,
      { apps: number; ratingSum: number; goals: number; assists: number }
    > = {};
    for (const { data } of results) {
      const mine = data?.matchInfo.find((m) => m.ouid === ouid);
      for (const p of mine?.player ?? []) {
        if (!isStarter(p)) continue;
        const s = (acc[p.spId] ??= {
          apps: 0,
          ratingSum: 0,
          goals: 0,
          assists: 0,
        });
        s.apps += 1;
        s.ratingSum += Number(p.status?.spRating ?? 0);
        s.goals += p.status?.goal ?? 0;
        s.assists += p.status?.assist ?? 0;
      }
    }
    const map: Record<number, PlayerSummary> = {};
    for (const [spId, s] of Object.entries(acc)) {
      map[Number(spId)] = {
        apps: s.apps,
        avgRating: s.apps > 0 ? s.ratingSum / s.apps : 0,
        goals: s.goals,
        assists: s.assists,
      };
    }
    return map;
  })();

  const loadedCount = results.filter((r) => r.data).length;
  const isLoading = !latest && loadedCount < matchIds.length;

  if (matchIds.length === 0) return null;

  if (isLoading) {
    return <div className="bg-surface-1 h-[480px] animate-pulse rounded-xl" />;
  }

  if (!latest) {
    return (
      <p className="text-fg-tertiary py-12 text-center text-sm">
        스쿼드 정보를 찾을 수 없습니다
      </p>
    );
  }

  const starters = latest.players.filter(isStarter);
  const subs = latest.players.filter((p) => !isStarter(p));

  return (
    <section className="bg-surface-1 border-line space-y-4 rounded-xl border p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h2 className="text-fg text-lg font-bold">현재 스쿼드</h2>
        <span className="text-fg-tertiary text-xs">
          최근 경기 기준 · {formatKstDate(latest.matchDate)}
        </span>
      </div>

      <div className="relative mx-auto aspect-[5/8] w-full max-w-sm overflow-hidden rounded-lg bg-[repeating-linear-gradient(0deg,#123f2b_0_10%,#164a33_10%_20%)] lg:aspect-square lg:max-w-none">
        <HalfPitch />
        <SquarePitch />
        {starters.map((player) => (
          <SquadCard
            key={player.spId}
            player={player}
            name={spidNameMap[player.spId] ?? "정보없음"}
            positionLabel={sppositionMap?.[player.spPosition]}
            summary={summaryMap[player.spId]}
            onSelect={() => {
              const summary = summaryMap[player.spId];
              const config =
                POSITION_GRID_MAP[player.spPosition] ?? DEFAULT_POSITION_CONFIG;
              setDetail({
                spId: player.spId,
                name: spidNameMap[player.spId] ?? "정보없음",
                positionLabel:
                  sppositionMap?.[player.spPosition] ?? config.label,
                grade: player.spGrade || 1,
                caption: `최근 ${loadedCount}경기 중 선발 기록`,
                rows: [
                  { label: "출전", value: `${summary?.apps ?? 0}경기` },
                  {
                    label: "평균 평점",
                    value: summary ? summary.avgRating.toFixed(1) : "-",
                  },
                  {
                    label: "골 · 도움",
                    value: `${summary?.goals ?? 0} · ${summary?.assists ?? 0}`,
                  },
                ],
              });
            }}
          />
        ))}
      </div>

      <p className="text-fg-tertiary text-center text-xs">
        ★ 최근 {loadedCount}경기 평균 평점 · 선수를 누르면 상세 기록
      </p>

      {subs.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-fg-secondary text-sm font-semibold">교체 명단</h3>
          {/* 교체 명단이 여러 줄로 쌓여 카드가 길어지지 않게 데스크톱은 한 줄 가로 스크롤 */}
          <ul className="flex flex-wrap gap-2 lg:[scrollbar-width:thin] lg:flex-nowrap lg:overflow-x-auto lg:pb-1">
            {subs.map((p) => (
              <li
                key={p.spId}
                className="bg-surface-2 flex shrink-0 items-center gap-1.5 rounded-full py-1 pr-3 pl-1 text-xs"
              >
                <PlayerImage spid={p.spId} className="h-6 w-6" />
                <span className="text-fg font-medium">
                  {shortName(spidNameMap[p.spId] ?? "정보없음")}
                </span>
                <span className="font-bold text-amber-500">
                  +{p.spGrade || 1}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <PlayerDetailDialog detail={detail} onClose={() => setDetail(null)} />
    </section>
  );
}

interface SquadCardProps {
  player: Player;
  name: string;
  positionLabel?: string;
  summary?: PlayerSummary;
  onSelect: () => void;
}

function SquadCard({
  player,
  name,
  positionLabel,
  summary,
  onSelect,
}: SquadCardProps) {
  const config =
    POSITION_GRID_MAP[player.spPosition] ?? DEFAULT_POSITION_CONFIG;
  const left = Math.min(92, Math.max(8, 50 + (config.x - 50) * 1.12));

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`${name} 상세 기록`}
      style={{ left: `${left}%`, top: `${config.y}%` } as CSSProperties}
      className="border-brand/50 hover:border-brand absolute flex w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center rounded-md border bg-black/65 px-1 py-0.5 text-center shadow-md backdrop-blur-sm transition-transform hover:z-20 hover:scale-110 lg:w-16"
    >
      {/* 카드 높이를 줄이려고 평점은 윗줄, 강화 등급은 이름 옆으로 합침 */}
      <div className="flex w-full items-center justify-between gap-0.5">
        <span
          className={`rounded-sm px-0.5 text-[10px] leading-tight font-extrabold ${getPositionColorClass(player.spPosition)}`}
        >
          {positionLabel ?? config.label}
        </span>
        {summary && (
          <span className="text-[10px] leading-tight font-bold text-white/85 tabular-nums">
            ★{summary.avgRating.toFixed(1)}
          </span>
        )}
      </div>
      <div className="my-0.5 flex h-6 w-6 justify-center lg:h-7 lg:w-7">
        <PlayerImage spid={player.spId} className="h-full" />
      </div>
      <div className="flex w-full items-baseline justify-center gap-0.5 text-[11px] leading-tight">
        <span className="min-w-0 truncate font-semibold text-white">
          {shortName(name)}
        </span>
        <span className="shrink-0 text-[10px] font-bold text-amber-300">
          +{player.spGrade || 1}
        </span>
      </div>
    </button>
  );
}

// 데스크톱 정사각형 보드용 반쪽 코트. HalfPitch(100x160)를 늘리면 원이 찌그러져서 따로 그린다
// 실제 규격(폭 68m) 비율: 페널티박스 59%, 골에어리어 27%, 센터서클 반지름 13.5%
function SquarePitch() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 hidden h-full w-full stroke-white/25 lg:block"
      strokeWidth="0.8"
      fill="none"
      viewBox="0 0 100 100"
    >
      <rect x="2" y="2" width="96" height="96" rx="0.6" />
      <path d="M 36.5 2 A 13.5 13.5 0 0 0 63.5 2" />
      <circle cx="50" cy="2" r="0.6" fill="rgba(255,255,255,0.4)" />

      <rect x="20.5" y="74" width="59" height="24" />
      <rect x="36.5" y="90" width="27" height="8" />
      <circle cx="50" cy="82" r="0.6" fill="rgba(255,255,255,0.4)" />
      <path d="M 39.1 74 A 13.5 13.5 0 0 1 60.9 74" />
    </svg>
  );
}
