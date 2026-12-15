import { useEffect, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import AiCoachChat from "./AiCoachChat";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [serverReady, setServerReady] = useState(false);

  // 모바일 전체 화면일 때 뒤 페이지가 같이 스크롤되지 않게
  useEffect(() => {
    if (!open || window.matchMedia("(min-width: 640px)").matches) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // 페이지 로드 시 AI 서버 미리 깨우기 (Render 무료 플랜 콜드 스타트 대응)
  useEffect(() => {
    fetch(`${import.meta.env.VITE_AI_API_URL}/health`)
      .then((res) => setServerReady(res.ok))
      .catch(() => {});
  }, []);

  return (
    <>
      {/* 닫아도 대화가 유지되도록 언마운트 대신 hidden 처리
          모바일: 전체 화면 / sm 이상: 오른쪽 아래 떠 있는 패널 */}
      <div
        role="dialog"
        aria-label="AI 전술 코치"
        className={`fixed inset-0 z-50 h-dvh sm:inset-auto sm:right-6 sm:bottom-24 sm:h-[min(560px,calc(100dvh-8rem))] sm:w-[380px] ${
          open ? "" : "hidden"
        }`}
      >
        <AiCoachChat onClose={() => setOpen(false)} serverReady={serverReady} />
      </div>

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "AI 코치 닫기" : "AI 코치 열기"}
        aria-expanded={open}
        // 모바일에서 열려 있을 땐 패널이 화면을 덮고 자체 닫기 버튼이 있으니 숨긴다
        className={`bg-brand text-primary-foreground shadow-brand/25 fixed right-5 bottom-5 z-50 h-14 ${
          open ? "hidden sm:flex" : "flex"
        } w-14 cursor-pointer items-center justify-center rounded-full shadow-lg transition hover:scale-105 sm:right-6 sm:bottom-6`}
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </>
  );
}
