export interface Source {
  source: string;
  page: number;
  score: number;
}

export type StreamEvent =
  { type: "sources"; data: Source[] } | { type: "token"; data: string };

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}
