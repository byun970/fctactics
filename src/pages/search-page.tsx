import { BarChart3, History, Shirt } from "lucide-react";
import { SearchForm } from "@/components/SearchForm";
import { RecentSearches } from "@/components/RecentSearches";

// 기능 소개 — 클릭되는 요소가 아니므로 버튼처럼 보이지 않게 아이콘 + 설명으로 표시
const FEATURES = [
  {
    icon: History,
    title: "최근 경기",
    desc: "스코어와 승패를 경기 유형별로",
  },
  {
    icon: Shirt,
    title: "스쿼드",
    desc: "양 팀 선수 배치와 평점",
  },
  {
    icon: BarChart3,
    title: "플레이 스타일",
    desc: "슈팅·패스·점유율 경향",
  },
];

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
          <RecentSearches />
        </div>

        <ul className="grid grid-cols-3 gap-2 pt-2 sm:gap-4">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <li key={title} className="flex flex-col items-center gap-1.5 px-1">
              <Icon className="text-brand size-5" aria-hidden />
              <p className="text-fg-secondary text-sm font-semibold">{title}</p>
              <p className="text-fg-tertiary hidden text-xs sm:block">{desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
