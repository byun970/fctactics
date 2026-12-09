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
        className={`fixed right-6 bottom-24 z-50 h-[560px] w-[calc(100vw-3rem)] sm:w-[380px] ${
          open ? "" : "hidden"
        }`}
      >
        <AiCoachChat onClose={() => setOpen(false)} serverReady={serverReady} />
      </div>

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="AI 코치 열기"
        className="fixed right-6 bottom-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition hover:scale-105"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </>
  );
}
