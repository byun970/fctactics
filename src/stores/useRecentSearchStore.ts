import { create } from "zustand";
import { persist } from "zustand/middleware";

const MAX_RECENT = 5;

interface RecentSearchState {
  recent: string[];
  addRecent: (nickname: string) => void;
  removeRecent: (nickname: string) => void;
}

// 최근 검색어: persist 미들웨어로 localStorage 에 저장되어 새로고침해도 유지
export const useRecentSearchStore = create<RecentSearchState>()(
  persist(
    (set) => ({
      recent: [],
      // 같은 닉네임은 맨 앞으로 옮기고, 최대 5개까지만 보관
      addRecent: (nickname) =>
        set((state) => ({
          recent: [
            nickname,
            ...state.recent.filter((n) => n !== nickname),
          ].slice(0, MAX_RECENT),
        })),
      removeRecent: (nickname) =>
        set((state) => ({
          recent: state.recent.filter((n) => n !== nickname),
        })),
    }),
    { name: "fctactics:recent-search" },
  ),
);
