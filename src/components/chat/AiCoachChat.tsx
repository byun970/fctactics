import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Send, X } from "lucide-react";
import { useChat } from "../../hooks/useChat";
import type { Source } from "../../types/chat";

const SUGGESTIONS = [
  "기본 포메이션 알려줘",
  "상대가 롱볼로 나오면?",
  "골키퍼 역할이 뭐야?",
];

// 같은 파일·페이지 출처를 하나로 묶기: [1][2] team_tactics.pdf p.1
function groupSources(sources: Source[]) {
  const groups = new Map<
    string,
    { source: string; page: number; nums: number[] }
  >();
  sources.forEach((s, i) => {
    const key = `${s.source}-${s.page}`;
    const g = groups.get(key) ?? { source: s.source, page: s.page, nums: [] };
    g.nums.push(i + 1);
    groups.set(key, g);
  });
  return [...groups.values()];
}

function TypingDots() {
  return (
    <div className="flex gap-1 py-1">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="h-2 w-2 animate-bounce rounded-full bg-gray-400"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
  );
}

function BotAvatar() {
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm">
      ⚽
    </div>
  );
}

interface Props {
  onClose?: () => void;
  serverReady: boolean;
}

export default function AiCoachChat({ onClose, serverReady }: Props) {
  const { messages, isLoading, error, send } = useChat();
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const submit = (text: string) => {
    if (!text.trim() || isLoading) return;
    send(text);
    setInput("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // isComposing: 한글 입력 중 Enter가 두 번 처리되는 버그 방지
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit(input);
    }
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl">
      {/* 헤더 */}
      <div className="flex items-center gap-3 bg-emerald-600 px-4 py-3 text-white">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
          ⚽
        </div>
        <div className="flex-1">
          <p className="leading-tight font-semibold">AI 전술 코치</p>
          {serverReady ? (
            <p className="flex items-center gap-1 text-xs text-emerald-100">
              <span className="h-2 w-2 rounded-full bg-green-400" /> 온라인
            </p>
          ) : (
            <p className="flex items-center gap-1 text-xs text-emerald-100">
              <span className="h-2 w-2 animate-pulse rounded-full bg-yellow-300" />{" "}
              서버 깨우는 중… (최대 1분)
            </p>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="닫기"
            className="rounded-full p-1 hover:bg-white/20"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* 메시지 영역 */}
      <div className="flex-1 space-y-4 overflow-y-auto bg-gray-50 p-4">
        {messages.length === 0 && (
          <div className="flex gap-2">
            <BotAvatar />
            <div className="space-y-2">
              <div className="rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-sm shadow-sm">
                안녕하세요! 팀 전술 노트를 바탕으로 답해 드리는 AI 코치예요.
                무엇이든 물어보세요 👋
              </div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => submit(q)}
                    className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs text-emerald-600 hover:bg-emerald-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-emerald-600 px-3 py-2 text-sm whitespace-pre-wrap text-white">
                {m.content}
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex gap-2">
              <BotAvatar />
              <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-sm whitespace-pre-wrap text-gray-900 shadow-sm">
                {m.content ||
                  (isLoading ? <TypingDots /> : "답변을 불러오지 못했어요.")}
                {!!m.sources?.length && m.content && (
                  <div className="mt-2 flex flex-wrap gap-1 border-t pt-2">
                    {groupSources(m.sources).map((g) => (
                      <span
                        key={`${g.source}-${g.page}`}
                        className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-500"
                      >
                        📄 {g.nums.map((n) => `[${n}]`).join("")} {g.source} p.
                        {g.page}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ),
        )}

        {error && <p className="text-center text-xs text-red-500">{error}</p>}
        <div ref={bottomRef} />
      </div>

      {/* 입력창 */}
      <div className="flex items-end gap-2 border-t bg-white p-3">
        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="메시지를 입력하세요"
          disabled={isLoading}
          className="max-h-24 flex-1 resize-none rounded-xl border bg-gray-50 px-3 py-2 text-sm outline-none focus:border-emerald-400"
        />
        <button
          onClick={() => submit(input)}
          disabled={isLoading || !input.trim()}
          aria-label="보내기"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white disabled:opacity-40"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
