import { useQueries } from "@tanstack/react-query";
import { matchDetailQueryOptions } from "@/hooks/useUserMatches";

interface RecentFormProps {
  matchIds: string[];
  ouid: string;
}

const RESULT_STYLE: Record<string, string> = {
  승: "bg-win text-primary-foreground",
  무: "bg-surface-3 text-fg-secondary",
  패: "bg-lose text-white",
};

// 최근 경기 승/무/패 요약 바 (왼쪽이 가장 최근)
export function RecentForm({ matchIds, ouid }: RecentFormProps) {
  // MatchItem·PlayStyleChart 와 같은 queryKey 라 추가 요청 없이 캐시를 공유
  const results = useQueries({
    queries: matchIds.map((id) => matchDetailQueryOptions(id)),
  });

  const outcomes = results.map(({ data }) => {
    const mine = data?.matchInfo.find((m) => m.ouid === ouid);
    return mine?.matchDetail?.matchResult ?? null; // 아직 로딩 중이면 null
  });

  const wins = outcomes.filter((r) => r === "승").length;
  const draws = outcomes.filter((r) => r === "무").length;
  const losses = outcomes.filter((r) => r === "패").length;
  const played = wins + draws + losses;

  if (matchIds.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-fg-tertiary text-sm">
        최근 {played}경기{" "}
        <span className="text-fg font-bold tabular-nums">
          <span className="text-win">{wins}승</span> {draws}무{" "}
          <span className="text-lose">{losses}패</span>
        </span>
        {played > 0 && (
          <span className="tabular-nums">
            {" "}
            · 승률 {Math.round((wins / played) * 100)}%
          </span>
        )}
      </p>

      <ol className="flex flex-wrap gap-1" aria-label="최근 경기 결과">
        {outcomes.map((result, i) => (
          <li
            key={matchIds[i]}
            title={result ?? "불러오는 중"}
            className={`flex size-6 items-center justify-center rounded text-xs font-bold ${
              result
                ? (RESULT_STYLE[result] ?? RESULT_STYLE["무"])
                : "bg-surface-2 animate-pulse"
            }`}
          >
            {result}
          </li>
        ))}
      </ol>
    </div>
  );
}
