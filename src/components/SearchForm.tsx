import { Loader2, Search } from "lucide-react";
import { Button } from "./ui/button";
import { useEffect, type FormEvent } from "react";
import { useSearchStore } from "@/stores/useSearchStore";
import { useNavigate, useParams } from "react-router";

interface SearchFormProps {
  isLoading: boolean;
}

export function SearchForm({ isLoading }: SearchFormProps) {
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

  return (
    // 알약 모양 검색창: 포커스되면 테두리가 브랜드 색으로 바뀜
    <form
      onSubmit={handleSubmit}
      className="bg-surface-1 border-line-strong focus-within:border-brand-strong flex items-center gap-2 rounded-full border p-1.5 pl-5 transition-colors"
    >
      <Search className="text-fg-tertiary size-5 shrink-0" aria-hidden />
      <input
        placeholder="구단주명을 입력하세요"
        aria-label="구단주명"
        value={inputNickName}
        onChange={(e) => setInputNickName(e.target.value)}
        disabled={isLoading}
        className="text-fg placeholder:text-fg-weak h-11 min-w-0 flex-1 bg-transparent text-base outline-none"
      />
      <Button size="lg" type="submit" disabled={isLoading}>
        {isLoading && <Loader2 className="animate-spin" />}
        검색
      </Button>
    </form>
  );
}
