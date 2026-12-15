import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Send, X } from "lucide-react";
import { useChat } from "../../hooks/useChat";
import { useChatContextStore } from "../../stores/useChatContextStore";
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
          className="bg-fg-tertiary h-2 w-2 animate-bounce rounded-full"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
  );
}

function BotAvatar() {
  return (
    <div className="bg-brand-weak ring-brand/40 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ring-1">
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
  const stats = useChatContextStore((s) => s.stats);
  const suggestions = stats
    ? [`${stats["구단주"]} 전적 보고 피드백해줘`, ...SUGGESTIONS]
    : SUGGESTIONS;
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
    <div className="bg-surface-1 border-line-strong flex h-full w-full flex-col overflow-hidden sm:rounded-2xl sm:border sm:shadow-2xl sm:shadow-black/60">
      {/* 헤더 */}
      <div className="bg-surface-2 border-line flex items-center gap-3 border-b px-4 py-3">
        <div className="bg-brand-weak ring-brand/40 flex h-9 w-9 items-center justify-center rounded-full ring-1">
          ⚽
        </div>
        <div className="flex-1">
          <p className="text-fg leading-tight font-bold">AI 전술 코치</p>
          {serverReady ? (
            <p className="text-fg-tertiary flex items-center gap-1.5 text-xs">
              <span className="bg-brand h-2 w-2 rounded-full" /> 온라인
            </p>
          ) : (
            <p className="text-fg-tertiary flex items-center gap-1.5 text-xs">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300" />{" "}
              서버 깨우는 중… (최대 1분)
            </p>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="닫기"
            className="text-fg-tertiary hover:bg-surface-3 hover:text-fg cursor-pointer rounded-full p-1.5"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* 메시지 영역 */}
      <div className="bg-canvas flex-1 space-y-4 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="flex gap-2">
            <BotAvatar />
            <div className="space-y-2">
              <div className="bg-surface-2 text-fg-secondary rounded-2xl rounded-tl-sm px-3 py-2 text-sm">
                안녕하세요! 팀 전술 노트를 바탕으로 답해 드리는 AI 코치예요.
                무엇이든 물어보세요 👋
              </div>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((q) => (
                  <button
                    key={q}
                    onClick={() => submit(q)}
                    className="border-brand-strong/50 text-brand hover:bg-brand-weak cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors"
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
              <div className="bg-brand text-primary-foreground max-w-[80%] rounded-2xl rounded-tr-sm px-3 py-2 text-sm font-medium whitespace-pre-wrap">
                {m.content}
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex gap-2">
              <BotAvatar />
              <div className="bg-surface-2 text-fg-secondary max-w-[80%] rounded-2xl rounded-tl-sm px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap">
                {m.content ||
                  (isLoading ? <TypingDots /> : "답변을 불러오지 못했어요.")}
                {!!m.sources?.length && m.content && (
                  <div className="border-line-strong mt-2 flex flex-wrap gap-1 border-t pt-2">
                    {groupSources(m.sources).map((g) => (
                      <span
                        key={`${g.source}-${g.page}`}
                        className="bg-surface-3 text-fg-tertiary rounded px-2 py-0.5 text-xs"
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

        {error && <p className="text-lose text-center text-xs">{error}</p>}
        <div ref={bottomRef} />
      </div>

      {/* 입력창 */}
      <div className="bg-surface-1 border-line flex items-end gap-2 border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="메시지를 입력하세요"
          disabled={isLoading}
          className="bg-surface-2 border-line-strong text-fg placeholder:text-fg-weak focus:border-brand-strong max-h-24 flex-1 resize-none rounded-xl border px-3 py-2 text-base outline-none sm:text-sm"
        />
        <button
          onClick={() => submit(input)}
          disabled={isLoading || !input.trim()}
          aria-label="보내기"
          className="bg-brand text-primary-foreground hover:bg-brand-strong flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors disabled:cursor-default disabled:opacity-30"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
