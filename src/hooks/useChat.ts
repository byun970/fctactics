import { useState } from "react";
import { streamChat } from "@/api/chat";
import { useChatContextStore } from "@/stores/useChatContextStore";
import type { ChatMessage } from "@/types/chat";

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async (question: string) => {
    if (!question.trim() || isLoading) return;

    // 이번 질문을 추가하기 전까지의 대화만 맥락으로 보낸다 (빈 답변은 제외)
    const history = messages
      .filter((m) => m.content.trim())
      .map(({ role, content }) => ({ role, content }));
    const stats = useChatContextStore.getState().stats;

    const assistantId = crypto.randomUUID();
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "user", content: question },
      { id: assistantId, role: "assistant", content: "" },
    ]);
    setIsLoading(true);
    setError(null);

    const update = (fn: (m: ChatMessage) => ChatMessage) =>
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? fn(m) : m)),
      );

    try {
      await streamChat(
        question,
        {
          onSources: (sources) => update((m) => ({ ...m, sources })),
          onToken: (token) =>
            update((m) => ({ ...m, content: m.content + token })),
        },
        { history, stats },
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "알 수 없는 오류");
    } finally {
      setIsLoading(false);
    }
  };

  return { messages, isLoading, error, send };
}
