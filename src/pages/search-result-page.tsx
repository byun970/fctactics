import { useUserMatches } from "@/hooks/useUserMatches";
import { useChatStatsSync } from "@/hooks/useChatStatsSync";
import { useSearchStore } from "@/stores/useSearchStore";
import { MatchTypeFilter } from "@/components/MatchTypeFilter";
import { Loader2, Search } from "lucide-react";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { MatchList } from "@/components/MatchList";
import axios from "axios";
import type { DivisionMeta } from "@/types/nexon";
import { lazy, Suspense } from "react";

// recharts 가 커서 검색 결과 페이지 진입 시에만 로드
const PlayStyleChart = lazy(() =>
  import("@/components/PlayStyleChart").then((m) => ({
    default: m.PlayStyleChart,
  })),
);
export function SearchResultPage() {
  const { nickname } = useParams<{ nickname: string }>();
  const decodedNickname = nickname ? decodeURIComponent(nickname) : "";
  const selectedMatchType = useSearchStore((state) => state.selectedMatchType);

  const {
    ouid,
    matchIds,
    maxDivision,
    meta: { matchTypes, sppositionMap, division },
    isLoading,
    isError,
    error,
  } = useUserMatches(decodedNickname, selectedMatchType);

  const userMaxDivisionId = maxDivision[0]?.division;

  const matchedDivision = division.find(
    (item: DivisionMeta) => item.divisionId === userMaxDivisionId,
  );

  const divisionName = matchedDivision?.divisionName ?? "기록 없음";

  // AI 코치가 이 구단주의 전적을 보고 답하도록 요약을 챗봇에 전달 (조기 return 보다 먼저 호출)
  useChatStatsSync({
    ouid,
    nickname: decodedNickname,
    matchIds,
    divisionName: matchedDivision?.divisionName,
    matchTypeLabel: matchTypes.find((t) => t.matchtype === selectedMatchType)
      ?.desc,
  });

  if (isLoading)
    return (
      <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-3">
        <Loader2 className="text-brand size-8 animate-spin" />
        <p className="text-fg-tertiary text-sm">결과 불러오는 중...</p>
      </div>
    );

  const getErrorMessage = () => {
    if (!isError) return null;
    if (axios.isAxiosError(error) && error.response?.status === 400) {
      return "존재하지 않는 구단주입니다.";
    }
    return error?.message ?? "데이터를 불러오는 중 오류가 발생했습니다.";
  };

  if (isError) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <p className="text-fg-secondary text-base font-semibold">
          {getErrorMessage()}
        </p>
        <Button asChild variant="secondary">
          <Link to="/">다시 검색하기</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 프로필 */}
      <section className="flex items-end justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <span className="border-brand-strong/40 text-brand inline-block rounded border px-2 py-0.5 text-xs font-bold">
            {divisionName}
          </span>
          <h1 className="text-fg truncate text-2xl font-extrabold tracking-tight sm:text-3xl">
            {decodedNickname}
          </h1>
        </div>
        <Button asChild variant="secondary" size="sm" className="shrink-0">
          <Link to="/">
            <Search />
            다시 검색
          </Link>
        </Button>
      </section>

      {ouid && <MatchTypeFilter matchTypes={matchTypes} />}

      {ouid && (
        <Suspense
          fallback={<div className="bg-surface-1 h-96 animate-pulse rounded-xl" />}
        >
          <PlayStyleChart matchIds={matchIds} ouid={ouid} />
        </Suspense>
      )}

      <MatchList
        key={`${ouid}-${selectedMatchType}`}
        matchIds={matchIds}
        ouid={ouid}
        sppositionMap={sppositionMap}
      />
    </div>
  );
}
