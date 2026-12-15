import { X } from "lucide-react";
import { Link } from "react-router";
import { useRecentSearchStore } from "@/stores/useRecentSearchStore";

export function RecentSearches() {
  const recent = useRecentSearchStore((state) => state.recent);
  const removeRecent = useRecentSearchStore((state) => state.removeRecent);

  if (recent.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <span className="text-fg-tertiary text-xs">최근 검색</span>
      {recent.map((nickname) => (
        <span
          key={nickname}
          className="bg-surface-2 hover:bg-surface-3 flex items-center rounded-full transition-colors"
        >
          <Link
            to={`/search/${encodeURIComponent(nickname)}`}
            className="text-fg-secondary hover:text-fg py-1.5 pl-3 text-sm font-medium"
          >
            {nickname}
          </Link>
          <button
            type="button"
            onClick={() => removeRecent(nickname)}
            aria-label={`${nickname} 최근 검색에서 삭제`}
            className="text-fg-weak hover:text-fg cursor-pointer rounded-full p-1.5"
          >
            <X className="size-3.5" />
          </button>
        </span>
      ))}
    </div>
  );
}
