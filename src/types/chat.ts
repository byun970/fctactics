export interface Source {
  source: string;
  page: number;
  score: number;
}

export type StreamEvent =
  { type: "sources"; data: Source[] } | { type: "token"; data: string };

// 서버로 보내는 이전 대화 (id·출처 제외)
export interface HistoryMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}
