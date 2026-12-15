import { Link, useMatch } from "react-router";
import { SearchForm } from "./SearchForm";

export default function Header() {
  // 홈에는 큰 검색창이 있으니, 결과 페이지에서만 헤더에 작은 검색창을 띄운다
  // (Layout 은 부모 라우트라 useParams 로는 :nickname 을 못 받아서 useMatch 로 판별)
  const isResultPage = useMatch("/search/:nickname");

  return (
    <header className="bg-canvas/80 border-line sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="mx-auto flex h-15 max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Link
          to="/"
          className="text-fg shrink-0 text-xl font-black tracking-tight sm:text-2xl"
        >
          <span className="text-brand">FC</span>TACTICS
        </Link>

        {isResultPage && (
          <div className="ml-auto min-w-0 flex-1 sm:max-w-sm">
            <SearchForm variant="compact" />
          </div>
        )}
      </div>
    </header>
  );
}
