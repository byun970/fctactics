import { Outlet } from "react-router";
import Header from "./Header";
import ChatWidget from "./chat/ChatWidget";

export default function Layout() {
  return (
    <div className="bg-canvas text-fg flex min-h-screen flex-col">
      <Header />

      {/* 헤더와 같은 컨테이너(max-w-6xl, px-4 sm:px-6)를 써서 왼쪽 끝을 맞춘다 */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>

      {/* 모바일에서는 챗봇 버튼에 가리지 않게 아래 여백을 더 둔다 */}
      <footer className="border-line text-fg-weak border-t pt-6 pb-24 text-center text-xs sm:pb-6">
        © FCTACTICS · Data based on NEXON Open API
      </footer>

      <ChatWidget />
    </div>
  );
}
