import type { Player } from "@/types/nexon";
import { useSpidNameMap } from "@/hooks/useUserMatches";
import { isStarter, shortName } from "@/utils/player";
import { PlayerImage } from "./PlayerImage";

interface MatchHighlightsProps {
  myTitle: string;
  myPlayers: Player[];
  opponentTitle: string;
  opponentPlayers: Player[];
}

interface Candidate {
  player: Player;
  teamName: string;
  isMine: boolean;
}

interface Highlight {
  label: string;
  value: string;
  pick: Candidate | null;
}

const rating = (p: Player) => Number(p.status?.spRating ?? 0);
const defense = (p: Player) => (p.status?.tackle ?? 0) + (p.status?.block ?? 0);

// 점수가 가장 높은 선수 (동점이면 평점이 높은 선수). 점수가 0이면 해당 없음
function pickBest(list: Candidate[], score: (p: Player) => number) {
  let best: Candidate | null = null;
  for (const c of list) {
    const s = score(c.player);
    if (s <= 0) continue;
    if (
      !best ||
      s > score(best.player) ||
      (s === score(best.player) && rating(c.player) > rating(best.player))
    ) {
      best = c;
    }
  }
  return best;
}

export function MatchHighlights({
  myTitle,
  myPlayers,
  opponentTitle,
  opponentPlayers,
}: MatchHighlightsProps) {
  const spidNameMap = useSpidNameMap();

  const all: Candidate[] = [
    ...myPlayers
      .filter(isStarter)
      .map((player) => ({ player, teamName: myTitle, isMine: true })),
    ...opponentPlayers
      .filter(isStarter)
      .map((player) => ({ player, teamName: opponentTitle, isMine: false })),
  ];

  const mom = pickBest(all, rating);
  const scorer = pickBest(all, (p) => p.status?.goal ?? 0);
  const assister = pickBest(all, (p) => p.status?.assist ?? 0);
  const defender = pickBest(all, defense);

  const highlights: Highlight[] = [
    {
      label: "최고 평점",
      value: mom ? `★ ${rating(mom.player).toFixed(1)}` : "",
      pick: mom,
    },
    {
      label: "최다 득점",
      value: scorer ? `${scorer.player.status.goal}골` : "",
      pick: scorer,
    },
    {
      label: "최다 어시",
      value: assister ? `${assister.player.status.assist}도움` : "",
      pick: assister,
    },
    {
      label: "최다 수비",
      value: defender
        ? `태클 ${defender.player.status.tackle} · 블락 ${defender.player.status.block}`
        : "",
      pick: defender,
    },
  ];

  return (
    <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {highlights.map(({ label, value, pick }) => (
        <li
          key={label}
          className={`bg-surface-2 flex min-w-0 items-center gap-2 rounded-lg p-2 lg:gap-2.5 lg:p-2.5 ${
            pick?.isMine ? "ring-brand/40 ring-1" : ""
          }`}
        >
          {pick ? (
            <>
              <div className="bg-surface-3 flex size-8 shrink-0 items-end justify-center overflow-hidden rounded-full lg:size-10">
                <PlayerImage spid={pick.player.spId} className="h-full" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-fg-tertiary text-xs leading-tight">
                  {label}
                </p>
                <p
                  className="text-fg truncate text-sm leading-tight font-bold"
                  title={spidNameMap[pick.player.spId]}
                >
                  {shortName(spidNameMap[pick.player.spId] ?? "정보없음")}
                </p>
                <p
                  className={`truncate text-xs leading-tight font-semibold tabular-nums ${
                    pick.isMine ? "text-brand" : "text-fg-secondary"
                  }`}
                >
                  {value}
                </p>
              </div>
            </>
          ) : (
            <div className="min-w-0 py-1">
              <p className="text-fg-tertiary text-xs">{label}</p>
              <p className="text-fg-weak mt-1 text-sm">기록 없음</p>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
