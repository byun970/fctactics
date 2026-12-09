import { type Player } from "@/types/nexon";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatKstDate } from "@/utils/date";
import { FieldLayout } from "./FieldLayout";
import { useMatchDetail } from "@/hooks/useUserMatches";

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
          <span className="text-fg-tertiary block text-xs">
            {formatKstDate(match.matchDate)}
          </span>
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
