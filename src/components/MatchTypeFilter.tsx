import { useSearchStore } from "@/stores/useSearchStore";
import { type MatchTypeMeta } from "@/types/nexon";

interface MatchTypeFilterProps {
  matchTypes: MatchTypeMeta[];
}

export function MatchTypeFilter({ matchTypes }: MatchTypeFilterProps) {
  const selectedMatchType = useSearchStore((state) => state.selectedMatchType);
  const setSelectedMatchType = useSearchStore(
    (state) => state.setSelectedMatchType,
  );

  if (!Array.isArray(matchTypes) || matchTypes.length === 0) {
    return null;
  }

  return (
    // 항목이 많아서 여러 줄로 쌓이지 않게 한 줄 가로 스크롤
    <div
      role="tablist"
      aria-label="경기 유형"
      className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {matchTypes.map((type) => {
        const isSelected = selectedMatchType === type.matchtype;
        return (
          <button
            key={type.matchtype}
            role="tab"
            aria-selected={isSelected}
            onClick={() => setSelectedMatchType(type.matchtype)}
            className={`h-9 shrink-0 cursor-pointer rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors ${
              isSelected
                ? "bg-brand text-primary-foreground"
                : "bg-surface-2 text-fg-tertiary hover:bg-surface-3 hover:text-fg"
            }`}
          >
            {type.desc}
          </button>
        );
      })}
    </div>
  );
}
