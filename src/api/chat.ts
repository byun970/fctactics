import type { HistoryMessage, Source, StreamEvent } from "@/types/chat";

const BASE_URL = import.meta.env.VITE_AI_API_URL;

interface StreamHandlers {
  onSources: (sources: Source[]) => void;
  onToken: (torken: string) => void;
}

interface ChatContext {
  history?: HistoryMessage[];
  stats?: Record<string, unknown> | null;
}

export async function streamChat(
  question: string,
  handlers: StreamHandlers,
  { history = [], stats }: ChatContext = {},
) {
  const res = await fetch(`${BASE_URL}/chat/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, history, ...(stats && { stats }) }),
  });
  if (!res.ok || !res.body) throw new Error(`요청 실패: ${res.status}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? ""; // 아직 덜 도착한 마지막 조각은 남겨두기

    for (const evt of events) {
      if (!evt.startsWith("data: ")) continue;
      const payload = evt.slice(6);
      if (payload === "[DONE]") return;

      const event = JSON.parse(payload) as StreamEvent;
      if (event.type === "sources") handlers.onSources(event.data);
      else handlers.onToken(event.data);
    }
  }
}
