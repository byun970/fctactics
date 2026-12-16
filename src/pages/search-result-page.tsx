import { useUserMatches } from "@/hooks/useUserMatches";
import { useChatStatsSync } from "@/hooks/useChatStatsSync";
import { useSearchStore } from "@/stores/useSearchStore";
import { MatchTypeFilter } from "@/components/MatchTypeFilter";
import { useParams } from "react-router";
import { Link } from "react-router";
import { RotateCw, SearchX, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MatchList } from "@/components/MatchList";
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
    notFound,
    isError,
    refetch,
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

  // AI 코치가 이 구단주의 전적을 보고 답하도록 요약을 챗봇에 전달 (조기 return 보다 먼저 호출)
  useChatStatsSync({
    ouid,
    nickname: decodedNickname,
    matchIds,
    divisionName: matchedDivision?.divisionName,
    matchTypeLabel: matchTypes.find((t) => t.matchtype === selectedMatchType)
      ?.desc,
  });

  // 전체 스피너 대신 실제 화면과 같은 뼈대를 먼저 보여줘서 레이아웃이 튀지 않게 한다
  if (isLoading) return <ResultSkeleton />;

  // 검색창은 헤더에 이미 있으니 본문에는 안내 + 다음 행동만 둔다
  if (notFound) {
    return (
      <EmptyState
        icon={<SearchX className="size-7" />}
        title={`'${decodedNickname}' 구단주를 찾을 수 없어요`}
        description="닉네임의 철자나 띄어쓰기를 확인한 뒤 위 검색창에서 다시 검색해 보세요."
      />
    );
  }

  if (isError) {
    return (
      <EmptyState
        icon={<TriangleAlert className="size-7" />}
        title="데이터를 불러오지 못했어요"
        description="NEXON API 응답이 늦거나 일시적인 오류일 수 있어요. 잠시 후 다시 시도해 주세요."
        action={
          <Button variant="outline" onClick={() => refetch()}>
            <RotateCw />
            다시 시도
          </Button>
        }
      />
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

function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-5 px-2 text-center">
      <div className="bg-surface-2 text-fg-tertiary flex size-16 items-center justify-center rounded-full">
        {icon}
      </div>
      <div className="space-y-2">
        <h1 className="text-fg text-lg font-bold break-all sm:text-xl">
          {title}
        </h1>
        <p className="text-fg-tertiary mx-auto max-w-sm text-sm">
          {description}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {action}
        <Button variant="ghost" asChild>
          <Link to="/">홈으로</Link>
        </Button>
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
