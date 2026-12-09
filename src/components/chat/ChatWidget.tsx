import { useEffect, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import AiCoachChat from "./AiCoachChat";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [serverReady, setServerReady] = useState(false);

  // 페이지 로드 시 AI 서버 미리 깨우기 (Render 무료 플랜 콜드 스타트 대응)
  useEffect(() => {
    fetch(`${import.meta.env.VITE_AI_API_URL}/health`)
      .then((res) => setServerReady(res.ok))
      .catch(() => {});
  }, []);

  return (
    <>
      {/* 닫아도 대화가 유지되도록 언마운트 대신 hidden 처리 */}
      <div
        className={`fixed right-5 bottom-23 z-50 h-[min(560px,calc(100dvh-8rem))] w-[calc(100vw-2.5rem)] sm:right-6 sm:bottom-24 sm:w-[380px] ${
          open ? "" : "hidden"
        }`}
      >
        <AiCoachChat onClose={() => setOpen(false)} serverReady={serverReady} />
      </div>

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="AI 코치 열기"
        className="bg-brand text-primary-foreground shadow-brand/25 fixed right-5 bottom-5 z-50 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full shadow-lg transition hover:scale-105 sm:right-6 sm:bottom-6"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </>
  );
}
