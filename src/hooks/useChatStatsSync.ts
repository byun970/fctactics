import { useEffect } from "react";
import { useQueries } from "@tanstack/react-query";
import { matchDetailQueryOptions } from "@/hooks/useUserMatches";
import { useChatContextStore } from "@/stores/useChatContextStore";
import { summarizeMatches } from "@/utils/matchSummary";

interface Params {
  ouid?: string;
  nickname: string;
  matchIds: string[];
  divisionName?: string;
  matchTypeLabel?: string;
}

/**
 * 검색 결과 페이지에 보이는 경기들의 전적 요약을 챗봇 저장소에 올린다.
 * MatchItem·PlayStyleChart 와 같은 queryKey 를 쓰므로 추가 요청 없이 캐시를 공유하고,
 * 페이지를 벗어나면 비워서 엉뚱한 구단주 전적이 전송되지 않게 한다.
 */
export function useChatStatsSync({
  ouid,
  nickname,
  matchIds,
  divisionName,
  matchTypeLabel,
}: Params) {
  const setStats = useChatContextStore((s) => s.setStats);

  const results = useQueries({
    queries: matchIds.map((id) => matchDetailQueryOptions(id)),
  });
  const loadedCount = results.filter((r) => r.data).length;

  useEffect(() => {
    if (!ouid || loadedCount === 0) {
      setStats(null);
      return;
    }
    const matches = results.flatMap((r) => (r.data ? [r.data] : []));
    setStats(
      summarizeMatches(matches, ouid, { nickname, divisionName, matchTypeLabel }),
    );
    // results 는 매 렌더 새 배열이라 로드된 개수로 갱신 시점을 판단한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedCount, ouid, nickname, divisionName, matchTypeLabel, setStats]);

  // 페이지를 떠날 때만 비우기
  useEffect(() => () => setStats(null), [setStats]);
}
