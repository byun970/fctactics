import { BarChart3, History, Shirt } from "lucide-react";
import { Link } from "react-router";
import { SearchForm } from "@/components/SearchForm";
import { RecentSearches } from "@/components/RecentSearches";

// 기능 소개 — 클릭되는 요소가 아니므로 버튼처럼 보이지 않게 아이콘 + 설명으로 표시
const FEATURES = [
  {
    icon: History,
    title: "최근 경기",
    desc: "스코어·승패 기록",
  },
  {
    icon: Shirt,
    title: "스쿼드",
    desc: "선수 배치와 평점",
  },
  {
    icon: BarChart3,
    title: "플레이 스타일",
    desc: "슈팅·패스·점유율",
  },
];

// 처음 온 사람(채용 담당자 등)은 구단주명을 모르니, 눌러서 바로 결과를 볼 수 있는 예시
// 실제로 최근 경기 기록이 있는 구단주명을 넣어야 한다. 비어 있으면 영역을 숨긴다
const EXAMPLE_NICKNAMES: string[] = [];

export default function SearchPage() {
  return (
    <div className="relative flex min-h-[65vh] flex-col items-center justify-center">
      {/* 은은한 브랜드 빛 */}
      <div
        aria-hidden
        className="bg-brand/10 pointer-events-none absolute top-1/3 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-96 sm:w-[36rem]"
      />

      <div className="relative w-full max-w-xl space-y-8 text-center">
        <div className="space-y-4">
          <span className="border-brand-strong/40 text-brand inline-block rounded border px-2 py-0.5 text-xs font-bold tracking-wide">
            FC ONLINE 전적 검색
          </span>
          <h1 className="text-fg text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">
            내 경기를 <span className="text-brand">전술</span>로 읽다
          </h1>
          <p className="text-fg-tertiary text-sm sm:text-base">
            구단주명으로 최근 전적, 스쿼드, 플레이 스타일을 확인하세요.
          </p>
        </div>

        <div className="space-y-4">
          <SearchForm isLoading={false} />
          {EXAMPLE_NICKNAMES.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-fg-tertiary text-xs">예시로 둘러보기</span>
              {EXAMPLE_NICKNAMES.map((nickname) => (
                <Link
                  key={nickname}
                  to={`/search/${encodeURIComponent(nickname)}`}
                  className="border-brand-strong/40 text-brand hover:bg-brand-weak rounded-full border px-3 py-1 text-sm font-semibold transition-colors"
                >
                  {nickname}
                </Link>
              ))}
            </div>
          )}
          <RecentSearches />
        </div>

        <ul className="grid grid-cols-3 gap-2 pt-2 sm:gap-4">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <li key={title} className="flex flex-col items-center gap-1.5 px-1">
              <Icon className="text-brand size-5" aria-hidden />
              <p className="text-fg-secondary text-sm font-semibold">{title}</p>
              <p className="text-fg-tertiary text-[11px] leading-snug sm:text-xs">
                {desc}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
