import { useState, type CSSProperties } from "react";
import type { Player } from "@/types/nexon";
import { PlayerImage } from "./PlayerImage";
import { MatchHighlights } from "./MatchHighlights";
import {
  DEFAULT_POSITION_CONFIG,
  POSITION_GRID_MAP,
  getPositionColorClass,
} from "@/constants/position";
import { useSpidNameMap } from "@/hooks/useUserMatches";
import { isStarter, shortName } from "@/utils/player";
import { PlayerDetailDialog, type PlayerDetail } from "./PlayerDetailDialog";

interface FieldLayoutProps {
  myTitle: string;
  myPlayers: Player[];
  opponentTitle: string;
  opponentPlayers: Player[];
  sppositionMap?: Record<number, string>;
}

const DOT = "rgba(255,255,255,0.4)";

// 모바일: 한 팀씩 반쪽 코트 (위 = 하프라인, 아래 = 우리 골대)
export function HalfPitch({ className = "lg:hidden" }: { className?: string }) {
  return (
    <svg
      className={`pointer-events-none absolute inset-0 h-full w-full stroke-white/25 ${className}`}
      strokeWidth="1.2"
      fill="none"
      viewBox="0 0 100 160"
      preserveAspectRatio="none"
    >
      <rect x="2" y="2" width="96" height="156" rx="1" />
      <path d="M 36 2 A 14 14 0 0 0 64 2" />
      <circle cx="50" cy="2" r="0.9" fill={DOT} />

      <rect x="22" y="122" width="56" height="36" />
      <rect x="37" y="146" width="26" height="12" />
      <circle cx="50" cy="135" r="0.9" fill={DOT} />
      <path d="M 41 122 A 10 10 0 0 1 59 122" />
    </svg>
  );
}

// 데스크톱: 가로 보드 (나 왼쪽 / 상대 오른쪽)
function HorizontalPitch() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 hidden h-full w-full stroke-white/25 lg:block"
      strokeWidth="1.2"
      fill="none"
      viewBox="0 0 160 100"
      preserveAspectRatio="none"
    >
      <rect x="2" y="2" width="156" height="96" rx="1" />
      <line x1="80" y1="2" x2="80" y2="98" />
      <circle cx="80" cy="50" r="12" />
      <circle cx="80" cy="50" r="0.8" fill={DOT} />

      <rect x="2" y="24" width="28" height="52" />
      <rect x="2" y="38" width="10" height="24" />
      <circle cx="21" cy="50" r="0.8" fill={DOT} />
      <path d="M 30 41 A 10 10 0 0 1 30 59" />

      <rect x="130" y="24" width="28" height="52" />
      <rect x="148" y="38" width="10" height="24" />
      <circle cx="139" cy="50" r="0.8" fill={DOT} />
      <path d="M 130 41 A 10 10 0 0 0 130 59" />
    </svg>
  );
}

interface TeamPlayersProps {
  players: Player[];
  sppositionMap?: Record<number, string>;
  isOpponent: boolean;
  /** 모바일에서 지금 보이는 팀인지 (데스크톱은 항상 두 팀 모두 표시) */
  isMobileVisible: boolean;
  onSelect: (detail: PlayerDetail) => void;
}

function TeamPlayers({
  players,
  sppositionMap,
  isOpponent,
  isMobileVisible,
  onSelect,
}: TeamPlayersProps) {
  const spidNameMap = useSpidNameMap();
  const mainPlayers = players.filter(isStarter);

  const ratings = mainPlayers
    .map((p) => Number(p.status?.spRating ?? 0))
    .filter((r) => !isNaN(r));
  const maxRating = ratings.length > 0 ? Math.max(...ratings) : 1;
  const minRating = ratings.length > 0 ? Math.min(...ratings) : 1;
  const hasRatingDiff = maxRating !== minRating;

  return (
    <>
      {mainPlayers.map((player) => {
        const config =
          POSITION_GRID_MAP[player.spPosition] ?? DEFAULT_POSITION_CONFIG;
        const positionLabel =
          sppositionMap?.[player.spPosition] ?? config.label;
        const { x, y } = config;

        // 모바일(반쪽 코트): 한 팀만 보이므로 반전 없이 위 = 공격, 아래 = 골키퍼.
        // 폭이 좁아 같은 줄 선수끼리 겹치지 않도록 좌우로 조금 넓히고, 가장자리는 잘리지 않게 제한
        const mobileTop = y;
        const mobileLeft = Math.min(92, Math.max(8, 50 + (x - 50) * 1.12));
        // 데스크톱(가로): 내 팀은 왼쪽 절반, 상대는 오른쪽 절반(상하 반전)
        const desktopLeft = isOpponent ? 50 + y / 2 : 50 - y / 2;
        const desktopTop = isOpponent ? 100 - x : x;

        const currentRating = Number(player.status?.spRating ?? 0);
        const isMax = hasRatingDiff && currentRating === maxRating;
        const isMin = hasRatingDiff && currentRating === minRating;

        let ratingColorClass = "text-white/80";
        if (isMax) {
          ratingColorClass =
            "text-amber-300 font-extrabold drop-shadow-[0_0_2px_rgba(251,191,36,0.8)]";
        } else if (isMin) {
          ratingColorClass = "text-rose-400 font-extrabold";
        }

        const fullName = spidNameMap[player?.spId] ?? "정보없음";
        const goal = player.status?.goal ?? 0;
        const assist = player.status?.assist ?? 0;

        return (
          <button
            type="button"
            key={player.spId}
            aria-label={`${fullName} 이 경기 기록`}
            onClick={() => {
              const st = player.status;
              onSelect({
                spId: player.spId,
                name: fullName,
                positionLabel,
                grade: player.spGrade || 1,
                caption: "이 경기 기록",
                rows: [
                  { label: "평점", value: st?.spRating ?? "-" },
                  { label: "골 · 도움", value: `${goal} · ${assist}` },
                  {
                    label: "슈팅 (유효)",
                    value: `${st?.shoot ?? 0} (${st?.effectiveShoot ?? 0})`,
                  },
                  {
                    label: "패스 성공",
                    value: `${st?.passSuccess ?? 0}/${st?.passTry ?? 0}`,
                  },
                  {
                    label: "드리블 성공",
                    value: `${st?.dribbleSuccess ?? 0}/${st?.dribbleTry ?? 0}`,
                  },
                  {
                    label: "태클 · 블락",
                    value: `${st?.tackle ?? 0} · ${st?.block ?? 0}`,
                  },
                ],
              });
            }}
            style={
              {
                "--m-left": `${mobileLeft}%`,
                "--m-top": `${mobileTop}%`,
                "--d-left": `${desktopLeft}%`,
                "--d-top": `${desktopTop}%`,
              } as CSSProperties
            }
            className={`absolute top-[var(--m-top)] left-[var(--m-left)] w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center rounded-md border bg-black/65 p-1 text-center shadow-md backdrop-blur-sm transition-transform hover:z-20 hover:scale-110 lg:top-[var(--d-top)] lg:left-[var(--d-left)] lg:flex lg:w-14 ${
              isMobileVisible ? "flex" : "hidden"
            } ${isOpponent ? "border-white/10" : "border-brand/50"}`}
          >
            <div className="flex w-full items-center justify-between gap-0.5">
              <span
                className={`rounded-sm px-0.5 text-[10px] leading-tight font-extrabold ${getPositionColorClass(player.spPosition)}`}
              >
                {positionLabel}
              </span>
              <span className="text-[10px] leading-tight font-bold text-amber-300">
                +{player.spGrade || 1}
              </span>
            </div>

            <div className="my-0.5 flex h-6 w-6 justify-center lg:h-7 lg:w-7">
              <PlayerImage spid={player.spId} className="h-full" />
            </div>

            <div className="w-full truncate text-[11px] leading-tight font-semibold text-white">
              {shortName(fullName)}
            </div>

            <div
              className={`w-full text-[11px] leading-tight font-bold tabular-nums ${ratingColorClass}`}
            >
              ★ {player.status?.spRating ?? "0.0"}
            </div>

            {/* 골(G)·어시스트(A)는 있을 때만 표시. 이모지 대신 축구 기록에서 흔히 쓰는 약어 */}
            {(goal > 0 || assist > 0) && (
              <div className="flex gap-1 text-[11px] leading-tight font-bold text-white tabular-nums">
                {goal > 0 && <span>G{goal}</span>}
                {assist > 0 && <span>A{assist}</span>}
              </div>
            )}
          </button>
        );
      })}
    </>
  );
}

const PITCH_WIDTH = "lg:max-w-[920px]";

export function FieldLayout({
  myTitle,
  myPlayers,
  opponentTitle,
  opponentPlayers,
  sppositionMap,
}: FieldLayoutProps) {
  // 모바일은 한 번에 한 팀만 보여준다
  const [mobileTeam, setMobileTeam] = useState<"my" | "opponent">("my");
  const [detail, setDetail] = useState<PlayerDetail | null>(null);

  return (
    <div className="space-y-3">
      <div className={`mx-auto ${PITCH_WIDTH}`}>
        <MatchHighlights
          myTitle={myTitle}
          myPlayers={myPlayers}
          opponentTitle={opponentTitle}
          opponentPlayers={opponentPlayers}
        />
      </div>

      {/* 모바일: 팀 전환 */}
      <div
        role="tablist"
        aria-label="스쿼드 팀 선택"
        className="bg-surface-2 mx-auto grid max-w-sm grid-cols-2 rounded-full p-1 lg:hidden"
      >
        {(
          [
            ["my", myTitle],
            ["opponent", opponentTitle],
          ] as const
        ).map(([key, title]) => (
          <button
            key={key}
            role="tab"
            aria-selected={mobileTeam === key}
            onClick={() => setMobileTeam(key)}
            className={`h-8 cursor-pointer truncate rounded-full px-3 text-sm font-semibold transition-colors ${
              mobileTeam === key
                ? key === "my"
                  ? "bg-brand text-primary-foreground"
                  : "bg-surface-3 text-fg"
                : "text-fg-tertiary"
            }`}
          >
            {title}
          </button>
        ))}
      </div>

      {/* 데스크톱: 팀 이름 */}
      <div
        className={`mx-auto hidden items-center justify-between text-sm font-semibold lg:flex ${PITCH_WIDTH}`}
      >
        <span className="text-fg-secondary flex items-center gap-1.5">
          <span className="bg-brand size-2 rounded-full" />
          {myTitle}
        </span>
        <span className="text-fg-tertiary">{opponentTitle}</span>
      </div>

      {/* 잔디 줄무늬: 모바일은 가로줄, 데스크톱은 세로줄 */}
      <div
        className={`relative mx-auto aspect-[5/8] w-full max-w-sm overflow-hidden rounded-lg bg-[repeating-linear-gradient(0deg,#123f2b_0_10%,#164a33_10%_20%)] lg:aspect-[8/5] lg:bg-[repeating-linear-gradient(90deg,#123f2b_0_6.25%,#164a33_6.25%_12.5%)] ${PITCH_WIDTH}`}
      >
        <HalfPitch />
        <HorizontalPitch />
        <TeamPlayers
          players={myPlayers}
          sppositionMap={sppositionMap}
          isOpponent={false}
          isMobileVisible={mobileTeam === "my"}
          onSelect={setDetail}
        />
        <TeamPlayers
          players={opponentPlayers}
          sppositionMap={sppositionMap}
          isOpponent
          isMobileVisible={mobileTeam === "opponent"}
          onSelect={setDetail}
        />
      </div>

      <p className="text-fg-tertiary text-center text-xs">
        선수를 누르면 이 경기 상세 기록
      </p>

      <PlayerDetailDialog detail={detail} onClose={() => setDetail(null)} />
    </div>
  );
}
