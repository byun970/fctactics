import { create } from "zustand";

// 검색 결과 페이지가 계산한 전적 요약을 챗봇이 요청에 실어 보내기 위한 저장소
interface ChatContextState {
  stats: Record<string, unknown> | null;
  setStats: (stats: Record<string, unknown> | null) => void;
}

export const useChatContextStore = create<ChatContextState>((set) => ({
  stats: null,
  setStats: (stats) => set({ stats }),
}));
