import type { MatchDetail } from "@/types/nexon";

const RECENT_RESULTS = 10;

const rate = (value: number, total: number) =>
  total > 0 ? Math.round((value / total) * 1000) / 10 : 0;

const round1 = (value: number) => Math.round(value * 10) / 10;

export interface SummaryContext {
  nickname: string;
  divisionName?: string;
  matchTypeLabel?: string;
}

/**
 * 최근 경기 상세를 AI 코치가 읽을 전적 요약으로 만든다.
 * 서버(fctactics-ai)의 `stats` 필드로 그대로 전송되며 형식은 자유다.
 * 키를 한글로 두어 LLM이 의미를 바로 알 수 있게 한다.
 */
export function summarizeMatches(
  matches: MatchDetail[],
  ouid: string,
  context: SummaryContext,
): Record<string, unknown> | null {
  const sum = {
    shoot: 0,
    effectiveShoot: 0,
    goal: 0,
    conceded: 0,
    passTry: 0,
    passSuccess: 0,
    dribbleTry: 0,
    dribbleSuccess: 0,
    tackle: 0,
    block: 0,
    foul: 0,
    possession: 0,
    win: 0,
    draw: 0,
    lose: 0,
    matches: 0,
  };
  const recent: string[] = [];

  // matchDate 내림차순(최신순)으로 정렬해 최근 결과를 만든다
  const sorted = [...matches].sort((a, b) =>
    b.matchDate.localeCompare(a.matchDate),
  );

  for (const match of sorted) {
    const mine = match.matchInfo.find((m) => m.ouid === ouid);
    if (!mine) continue;
    const opponent = match.matchInfo.find((m) => m.ouid !== ouid);

    // MatchItem 의 스코어 표시와 같은 기준(goalTotal)
    const goalsFor = mine.shoot?.goalTotal ?? 0;
    const goalsAgainst = opponent?.shoot?.goalTotal ?? 0;

    sum.matches += 1;
    sum.goal += goalsFor;
    sum.conceded += goalsAgainst;
    sum.possession += mine.matchDetail?.possession ?? 0;
    sum.foul += mine.matchDetail?.foul ?? 0;

    const result = mine.matchDetail?.matchResult;
    if (result === "승") sum.win += 1;
    else if (result === "무") sum.draw += 1;
    else if (result === "패") sum.lose += 1;
    if (recent.length < RECENT_RESULTS) {
      recent.push(`${result ?? "-"} ${goalsFor}:${goalsAgainst}`);
    }

    for (const player of mine.player ?? []) {
      if (!player.status) continue;
      sum.shoot += player.status.shoot;
      sum.effectiveShoot += player.status.effectiveShoot;
      sum.passTry += player.status.passTry;
      sum.passSuccess += player.status.passSuccess;
      sum.dribbleTry += player.status.dribbleTry;
      sum.dribbleSuccess += player.status.dribbleSuccess;
      sum.tackle += player.status.tackle;
      sum.block += player.status.block;
    }
  }

  if (sum.matches === 0) return null;

  const avg = (v: number) => round1(v / sum.matches);

  return {
    구단주: context.nickname,
    ...(context.divisionName && { "최고 등급": context.divisionName }),
    ...(context.matchTypeLabel && { "경기 유형": context.matchTypeLabel }),
    "분석한 경기 수": sum.matches,
    전적: `${sum.win}승 ${sum.draw}무 ${sum.lose}패`,
    승률: `${rate(sum.win, sum.matches)}%`,
    "경기당 득점": avg(sum.goal),
    "경기당 실점": avg(sum.conceded),
    "평균 점유율": `${avg(sum.possession)}%`,
    "경기당 슈팅": avg(sum.shoot),
    "유효 슈팅률": `${rate(sum.effectiveShoot, sum.shoot)}%`,
    "골 결정력(슈팅 대비 득점)": `${rate(sum.goal, sum.shoot)}%`,
    "패스 성공률": `${rate(sum.passSuccess, sum.passTry)}%`,
    "드리블 성공률": `${rate(sum.dribbleSuccess, sum.dribbleTry)}%`,
    "경기당 태클": avg(sum.tackle),
    "경기당 블락": avg(sum.block),
    "경기당 파울": avg(sum.foul),
    "최근 경기 결과(최신순, 내 득점:상대 득점)": recent,
  };
}
