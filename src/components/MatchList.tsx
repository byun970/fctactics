import { MatchItem } from "./MatchItem";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { spidNameMapQueryOptions } from "@/hooks/useUserMatches";

interface MatchListProps {
  matchIds: string[];
  ouid?: string;
  sppositionMap?: Record<number, string>;
}

const PAGE_SIZE = 5;

export function MatchList({ matchIds, ouid, sppositionMap }: MatchListProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const queryClient = useQueryClient();

  // 스쿼드 펼칠 때 바로 보이도록 선수 이름 메타를 백그라운드에서 미리 로드
  useEffect(() => {
    queryClient.prefetchQuery(spidNameMapQueryOptions);
  }, [queryClient]);

  // 보이는 매치만 상세 정보를 요청
  const visibleIds = matchIds.slice(0, visibleCount);
  const hasMore = visibleCount < matchIds.length;

  const handleLoadMore = () => {
    setVisibleCount((prevCount) => prevCount + PAGE_SIZE);
  };

  if (matchIds.length === 0) {
    return (
      <p className="text-fg-tertiary py-12 text-center text-sm">
        최근 매치 기록이 없습니다
      </p>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex items-baseline gap-2">
        <h2 className="text-fg text-lg font-bold">최근 매치 기록</h2>
        <span className="text-fg-tertiary text-xs">{matchIds.length}경기</span>
      </div>

      <ul className="space-y-2">
        {visibleIds.map((matchId) => (
          <li key={matchId}>
            <MatchItem
              matchId={matchId}
              ouid={ouid}
              sppositionMap={sppositionMap}
            />
          </li>
        ))}
      </ul>

      {hasMore && (
        <div className="flex justify-center pt-2">
          <Button variant="secondary" onClick={handleLoadMore}>
            더보기 ({visibleCount}/{matchIds.length})
          </Button>
        </div>
      )}
    </section>
  );
}
