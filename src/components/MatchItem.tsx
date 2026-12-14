import { type Player } from "@/types/nexon";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatKstDate } from "@/utils/date";
import { FieldLayout } from "./FieldLayout";
import { useMatchDetail, useSpidNameMap } from "@/hooks/useUserMatches";
import { isStarter, shortName } from "@/utils/player";

interface MatchItemProps {
  matchId: string;
  ouid?: string;
  sppositionMap?: Record<number, string>;
}

// 결과별 색: 왼쪽 띠(bar), 글자(text)
const RESULT_CONFIG: Record<string, { bar: string; text: string }> = {
  승: { bar: "bg-win", text: "text-win" },
  패: { bar: "bg-lose", text: "text-lose" },
  무: { bar: "bg-draw", text: "text-draw" },
};

// spPosition 기반 교체 선수 제외는 FieldLayout 에서 처리
const hasStatus = (player: Player) => !!player.status;

export function MatchItem({ matchId, ouid, sppositionMap }: MatchItemProps) {
  const { data: match, isLoading, isError } = useMatchDetail(matchId);
  const spidNameMap = useSpidNameMap();
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // 펼치면 보드가 한 화면에 들어오도록 스크롤 (헤더 높이만큼 scroll-mt)
  useEffect(() => {
    if (isOpen) {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [isOpen]);

  if (isLoading) {
    return <div className="bg-surface-1 h-[72px] animate-pulse rounded-xl" />;
  }

  if (isError || !match) {
    return (
      <div className="bg-surface-1 text-fg-tertiary rounded-xl p-4 text-sm">
        경기 정보를 불러오지 못했습니다.
      </div>
    );
  }

  const myInfo =
    match.matchInfo.find((m) => m.ouid === ouid) ?? match.matchInfo[0];
  const opponentInfo = match.matchInfo.find((m) => m.ouid !== ouid);
  const myPlayers: Player[] = myInfo?.player ?? [];
  const opponentPlayers: Player[] = opponentInfo?.player ?? [];

  const result = myInfo?.matchDetail?.matchResult;

  // 펼치지 않아도 경기 흐름을 알 수 있게 점유율·슈팅·내 팀 최고 평점 선수를 한 줄에 요약
  const possession = myInfo?.matchDetail?.possession;
  const shots = myInfo?.shoot?.shootTotal;
  const myBest = myPlayers
    .filter((p) => isStarter(p) && p.status)
    .reduce<Player | null>(
      (best, p) =>
        !best ||
        Number(p.status.spRating ?? 0) > Number(best.status.spRating ?? 0)
          ? p
          : best,
      null,
    );
  const summary = [
    possession != null && `점유율 ${possession}%`,
    shots != null && `슈팅 ${shots}`,
    myBest &&
      `MOM ${shortName(spidNameMap[myBest.spId] ?? "정보없음")} ★${Number(myBest.status.spRating ?? 0).toFixed(1)}`,
  ].filter(Boolean);
  const config = (result && RESULT_CONFIG[result]) || RESULT_CONFIG["무"];

  return (
    <div className="bg-surface-1 border-line overflow-hidden rounded-xl border">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((o) => !o)}
        className="hover:bg-surface-2 flex w-full cursor-pointer items-center gap-3 p-4 pl-0 text-left transition-colors sm:gap-4"
      >
        {/* 결과 색 띠 */}
        <span className={`h-10 w-1 shrink-0 rounded-r ${config.bar}`} />

        <span
          className={`w-5 shrink-0 text-base font-extrabold ${config.text}`}
        >
          {result ?? "-"}
        </span>

        <span className="min-w-0 flex-1">
          <span className="text-fg-secondary block truncate text-[15px] font-semibold">
            vs {opponentInfo?.nickname ?? "상대"}
          </span>
          <span className="text-fg-tertiary block truncate text-xs">
            {formatKstDate(match.matchDate)}
            {summary.length > 0 && (
              <span className="hidden sm:inline"> · {summary.join(" · ")}</span>
            )}
          </span>
          {/* 모바일은 폭이 좁아 요약을 한 줄 아래로 */}
          {summary.length > 0 && (
            <span className="text-fg-tertiary block truncate text-xs sm:hidden">
              {summary.join(" · ")}
            </span>
          )}
        </span>

        <span className="text-fg shrink-0 text-xl font-extrabold tabular-nums sm:text-2xl">
          {myInfo?.shoot?.goalTotal ?? 0}
          <span className="text-fg-weak mx-1.5">:</span>
          {opponentInfo?.shoot?.goalTotal ?? 0}
        </span>

        <ChevronDown
          className={`text-fg-tertiary size-5 shrink-0 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden
        />
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          className="border-line scroll-mt-18 border-t p-3 sm:p-4"
        >
          <FieldLayout
            myTitle={myInfo?.nickname ?? "내 스쿼드"}
            myPlayers={myPlayers.filter(hasStatus)}
            opponentTitle={opponentInfo?.nickname ?? "상대 스쿼드"}
            opponentPlayers={opponentPlayers.filter(hasStatus)}
            sppositionMap={sppositionMap}
          />
        </div>
      )}
    </div>
  );
}
