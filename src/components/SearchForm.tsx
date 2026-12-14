import { Loader2, Search } from "lucide-react";
import { Button } from "./ui/button";
import { useEffect, type FormEvent } from "react";
import { useSearchStore } from "@/stores/useSearchStore";
import { useNavigate, useParams } from "react-router";

interface SearchFormProps {
  isLoading?: boolean;
  /** hero: 홈 화면의 큰 검색창 / compact: 헤더·에러 화면용 작은 검색창 */
  variant?: "hero" | "compact";
}

export function SearchForm({
  isLoading = false,
  variant = "hero",
}: SearchFormProps) {
  const { nickname } = useParams<{ nickname: string }>();
  const inputNickName = useSearchStore((state) => state.inputNickName);
  const navigate = useNavigate();

  const setInputNickName = useSearchStore((state) => state.setInputNickName);
  const setSearchTarget = useSearchStore((state) => state.setSearchTarget);

  useEffect(() => {
    if (nickname) {
      const decoded = decodeURIComponent(nickname);
      setInputNickName(decoded);
      setSearchTarget(decoded);
    }
  }, [nickname, setInputNickName, setSearchTarget]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputNickName.trim()) return;
    setSearchTarget(inputNickName.trim());
    navigate(`/search/${encodeURIComponent(inputNickName.trim())}`);
  };

  const isCompact = variant === "compact";

  return (
    // 알약 모양 검색창: 포커스되면 테두리가 브랜드 색으로 바뀜
    <form
      onSubmit={handleSubmit}
      role="search"
      className={`bg-surface-1 border-line-strong focus-within:border-brand-strong flex items-center rounded-full border transition-colors ${
        isCompact ? "gap-1.5 p-1 pl-3.5" : "gap-2 p-1.5 pl-5"
      }`}
    >
      <Search
        className={`text-fg-tertiary shrink-0 ${isCompact ? "size-4" : "size-5"}`}
        aria-hidden
      />
      <input
        placeholder={isCompact ? "구단주명 검색" : "구단주명을 입력하세요"}
        aria-label="구단주명"
        value={inputNickName}
        onChange={(e) => setInputNickName(e.target.value)}
        disabled={isLoading}
        className={`text-fg placeholder:text-fg-weak min-w-0 flex-1 bg-transparent outline-none ${
          isCompact ? "h-8 text-sm" : "h-11 text-base"
        }`}
      />
      <Button size={isCompact ? "sm" : "lg"} type="submit" disabled={isLoading}>
        {isLoading && <Loader2 className="animate-spin" />}
        검색
      </Button>
    </form>
  );
}
