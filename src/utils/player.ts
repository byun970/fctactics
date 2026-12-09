import type { Player } from "@/types/nexon";

// 교체 대기 선수(spPosition 28)는 경기장·하이라이트에서 제외
export const isStarter = (player: Player) => player.spPosition !== 28;

// 카드 폭이 좁아서 이름은 마지막 단어(대개 성)만 표시
export const shortName = (name: string) => {
  const words = name.trim().split(/\s+/);
  return words.length > 1 ? words[words.length - 1] : name;
};
