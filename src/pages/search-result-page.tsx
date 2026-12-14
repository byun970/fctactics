import { useUserMatches } from "@/hooks/useUserMatches";
import { useSearchStore } from "@/stores/useSearchStore";
import { MatchTypeFilter } from "@/components/MatchTypeFilter";
import { useParams } from "react-router";
import { SearchForm } from "@/components/SearchForm";
import { MatchList } from "@/components/MatchList";
import axios from "axios";
import type { DivisionMeta } from "@/types/nexon";
import { lazy, Suspense, useEffect, useState } from "react";
import { RecentForm } from "@/components/RecentForm";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useRecentSearchStore } from "@/stores/useRecentSearchStore";
import { CurrentSquad } from "@/components/CurrentSquad";

// 모바일은 화면이 좁아서 탭으로 하나씩, 데스크톱은 전부 펼쳐서 보여준다
const TABS = [
  ["squad", "내 스쿼드"],
  ["stats", "통계"],
  ["matches", "경기 기록"],
] as const;
type TabKey = (typeof TABS)[number][0];

// recharts 가 커서 검색 결과 페이지 진입 시에만 로드
const PlayStyleChart = lazy(() =>
  import("@/components/PlayStyleChart").then((m) => ({
    default: m.PlayStyleChart,
  })),
);
export function SearchResultPage() {
  const { nickname } = useParams<{ nickname: string }>();
  const decodedNickname = nickname ? decodeURIComponent(nickname) : "";
  useDocumentTitle(decodedNickname ? `${decodedNickname} 전적` : undefined);
  const selectedMatchType = useSearchStore((state) => state.selectedMatchType);
  const [tab, setTab] = useState<TabKey>("squad");
  // 모바일에서 선택 안 된 탭은 숨김 (lg 이상에서는 항상 표시)
  const panelClass = (key: TabKey) =>
    tab === key ? "block" : "hidden lg:block";

  const {
    ouid,
    matchIds,
    maxDivision,
    meta: { matchTypes, sppositionMap, division },
    isLoading,
    isError,
    error,
  } = useUserMatches(decodedNickname, selectedMatchType);

  // 존재하는 구단주로 확인되면(ouid 조회 성공) 최근 검색어에 저장
  const addRecent = useRecentSearchStore((state) => state.addRecent);
  useEffect(() => {
    if (ouid && decodedNickname) addRecent(decodedNickname);
  }, [ouid, decodedNickname, addRecent]);

  const userMaxDivisionId = maxDivision[0]?.division;

  const matchedDivision = division.find(
    (item: DivisionMeta) => item.divisionId === userMaxDivisionId,
  );

  const divisionName = matchedDivision?.divisionName ?? "기록 없음";

  // 전체 스피너 대신 실제 화면과 같은 뼈대를 먼저 보여줘서 레이아웃이 튀지 않게 한다
  if (isLoading) return <ResultSkeleton />;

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
        {/* 홈으로 돌아가지 않고 이 자리에서 바로 다시 검색 */}
        <div className="w-full max-w-sm">
          <SearchForm variant="compact" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 프로필 */}
      <section>
        <div className="min-w-0 space-y-2">
          <span className="border-brand-strong/40 text-brand inline-block rounded border px-2 py-0.5 text-xs font-bold">
            {divisionName}
          </span>
          <h1 className="text-fg truncate text-2xl font-extrabold tracking-tight sm:text-3xl">
            {decodedNickname}
          </h1>
          {ouid && <RecentForm matchIds={matchIds} ouid={ouid} />}
        </div>
      </section>

      {ouid && <MatchTypeFilter matchTypes={matchTypes} />}

      {/* 모바일 탭 */}
      {ouid && (
        <div
          role="tablist"
          aria-label="검색 결과 보기"
          className="bg-surface-2 grid grid-cols-3 rounded-full p-1 lg:hidden"
        >
          {TABS.map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`h-9 cursor-pointer rounded-full text-sm font-semibold transition-colors ${
                tab === key
                  ? "bg-brand text-primary-foreground"
                  : "text-fg-tertiary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {ouid && (
        <div className="grid gap-8 lg:grid-cols-2 lg:items-stretch">
          <div className={panelClass("squad")}>
            <CurrentSquad
              key={`${ouid}-${selectedMatchType}`}
              matchIds={matchIds}
              ouid={ouid}
              sppositionMap={sppositionMap}
            />
          </div>
          <div className={`${panelClass("stats")} lg:h-full`}>
            <Suspense
              fallback={
                <div className="bg-surface-1 h-96 animate-pulse rounded-xl" />
              }
            >
              <PlayStyleChart matchIds={matchIds} ouid={ouid} />
            </Suspense>
          </div>
        </div>
      )}

      <div className={panelClass("matches")}>
        <MatchList
          key={`${ouid}-${selectedMatchType}`}
          matchIds={matchIds}
          ouid={ouid}
          sppositionMap={sppositionMap}
        />
      </div>
    </div>
  );
}

function ResultSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="결과 불러오는 중">
      <div className="space-y-3">
        <div className="bg-surface-2 h-5 w-20 animate-pulse rounded" />
        <div className="bg-surface-2 h-8 w-48 animate-pulse rounded" />
        <div className="flex gap-1">
          {Array.from({ length: 10 }, (_, i) => (
            <div
              key={i}
              className="bg-surface-2 size-6 animate-pulse rounded"
            />
          ))}
        </div>
      </div>
      <div className="flex gap-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="bg-surface-2 h-9 w-24 animate-pulse rounded-full"
          />
        ))}
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="bg-surface-1 h-[480px] animate-pulse rounded-xl" />
        <div className="bg-surface-1 hidden h-[480px] animate-pulse rounded-xl lg:block" />
      </div>
    </div>
  );
}
