import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { matchDetailQueryOptions } from "@/hooks/useUserMatches";
import type { MatchInfo } from "@/types/nexon";

interface PlayStyleChartProps {
  matchIds: string[];
  ouid: string;
}

// 좁은 화면에서도 라벨이 숨지 않게 띄어쓰기 기준으로 줄을 나눔
function MultiLineTick({
  x,
  y,
  payload,
}: {
  x?: number;
  y?: number;
  payload?: { value: string };
}) {
  const words = (payload?.value ?? "").split(" ");
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={12}
      fill="var(--fg-tertiary)"
    >
      {words.map((word) => (
        <tspan key={word} x={x} dy={14}>
          {word}
        </tspan>
      ))}
    </text>
  );
}

const rate = (value: number, total: number) =>
  total > 0 ? Math.round((value / total) * 1000) / 10 : 0;

// 한 팀(나 또는 상대)의 누적 기록
interface Totals {
  shoot: number;
  effectiveShoot: number;
  goal: number;
  passTry: number;
  passSuccess: number;
  dribbleTry: number;
  dribbleSuccess: number;
  assist: number;
  tackle: number;
  block: number;
  foul: number;
  possession: number;
  matches: number;
}

const emptyTotals = (): Totals => ({
  shoot: 0,
  effectiveShoot: 0,
  goal: 0,
  passTry: 0,
  passSuccess: 0,
  dribbleTry: 0,
  dribbleSuccess: 0,
  assist: 0,
  tackle: 0,
  block: 0,
  foul: 0,
  possession: 0,
  matches: 0,
});

function addMatch(total: Totals, info: MatchInfo) {
  total.matches += 1;
  total.possession += info.matchDetail?.possession ?? 0;
  total.foul += info.matchDetail?.foul ?? 0;
  for (const player of info.player ?? []) {
    // 교체 대기 선수는 status 가 비어 있을 수 있어서 ?? 0 으로 NaN 방지
    if (!player.status) continue;
    total.shoot += player.status.shoot ?? 0;
    total.effectiveShoot += player.status.effectiveShoot ?? 0;
    total.goal += player.status.goal ?? 0;
    total.passTry += player.status.passTry ?? 0;
    total.passSuccess += player.status.passSuccess ?? 0;
    total.dribbleTry += player.status.dribbleTry ?? 0;
    total.dribbleSuccess += player.status.dribbleSuccess ?? 0;
    total.assist += player.status.assist ?? 0;
    total.tackle += player.status.tackle ?? 0;
    total.block += player.status.block ?? 0;
  }
}

const perMatch = (v: number, matches: number) =>
  matches > 0 ? Math.round((v / matches) * 10) / 10 : 0;

// "82%" 만으로는 좋은지 나쁜지 알 수 없어서, 같은 경기의 상대 평균을 기준으로 함께 보여준다
// (넥슨 Open API 에는 등급별 평균 같은 통계가 없어서, 실제로 있는 데이터 중 가장 공정한 비교 대상)
export function PlayStyleChart({ matchIds, ouid }: PlayStyleChartProps) {
  // MatchItem 과 같은 queryKey 를 사용하므로 추가 요청 없이 캐시를 공유
  const results = useQueries({
    queries: matchIds.map((id) => matchDetailQueryOptions(id)),
  });

  const loadedCount = results.filter((r) => r.data).length;

  const data = useMemo(() => {
    const me = emptyTotals();
    const opp = emptyTotals();

    for (const { data: match } of results) {
      const mine = match?.matchInfo.find((m) => m.ouid === ouid);
      const theirs = match?.matchInfo.find((m) => m.ouid !== ouid);
      if (!mine) continue;
      addMatch(me, mine);
      if (theirs) addMatch(opp, theirs);
    }

    if (me.matches === 0) return null;

    const bars = [
      {
        name: "유효 슈팅률",
        me: rate(me.effectiveShoot, me.shoot),
        opp: rate(opp.effectiveShoot, opp.shoot),
      },
      {
        name: "골 결정력",
        me: rate(me.goal, me.shoot),
        opp: rate(opp.goal, opp.shoot),
      },
      {
        name: "패스 성공률",
        me: rate(me.passSuccess, me.passTry),
        opp: rate(opp.passSuccess, opp.passTry),
      },
      {
        name: "드리블 성공률",
        me: rate(me.dribbleSuccess, me.dribbleTry),
        opp: rate(opp.dribbleSuccess, opp.dribbleTry),
      },
      {
        name: "평균 점유율",
        me: perMatch(me.possession, me.matches),
        opp: perMatch(opp.possession, opp.matches),
      },
    ];

    // lowerIsBetter: 파울처럼 적을수록 좋은 지표
    const stats = [
      { label: "경기당 득점", key: "goal" as const },
      { label: "경기당 도움", key: "assist" as const },
      { label: "경기당 슈팅", key: "shoot" as const },
      { label: "경기당 태클", key: "tackle" as const },
      { label: "경기당 블락", key: "block" as const },
      { label: "경기당 파울", key: "foul" as const, lowerIsBetter: true },
    ].map(({ label, key, lowerIsBetter }) => ({
      label,
      me: perMatch(me[key], me.matches),
      opp: perMatch(opp[key], opp.matches),
      lowerIsBetter: !!lowerIsBetter,
    }));

    return { bars, stats };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedCount, ouid]);

  if (!data) return null;

  return (
    <section className="bg-surface-1 border-line flex h-full flex-col rounded-xl border p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h2 className="text-fg text-lg font-bold">플레이 스타일</h2>
        <span className="text-fg-tertiary text-xs">
          최근 {loadedCount}경기 · 상대 평균과 비교
        </span>
      </div>

      {/* 데스크톱에서는 옆의 스쿼드 카드 높이만큼 차트가 늘어나 빈 공간이 생기지 않게 한다 */}
      <div className="h-64 lg:min-h-64 lg:flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data.bars}
            margin={{ top: 8, right: 8, left: -12 }}
            barGap={2}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--line)"
            />
            <XAxis
              dataKey="name"
              interval={0}
              height={40}
              tick={<MultiLineTick />}
              axisLine={{ stroke: "var(--line-strong)" }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              unit="%"
              fontSize={11}
              tick={{ fill: "var(--fg-tertiary)" }}
              axisLine={false}
              tickLine={false}
            />
            {/* 50% 기준선: 막대가 절반을 넘는지 한눈에 */}
            <ReferenceLine
              y={50}
              stroke="var(--fg-weak)"
              strokeDasharray="4 4"
            />
            <Tooltip
              formatter={(v) => `${v}%`}
              cursor={{ fill: "rgba(255,255,255,0.04)" }}
              contentStyle={{
                background: "var(--surface-2)",
                border: "1px solid var(--line-strong)",
                borderRadius: 8,
                color: "var(--fg)",
                fontSize: 13,
              }}
              labelStyle={{ color: "var(--fg-tertiary)" }}
            />
            <Legend
              verticalAlign="top"
              align="right"
              height={28}
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: 12 }}
              // 범례 글자는 막대 색이 아니라 라벨 색으로 (어두운 회색 글자가 안 읽혀서)
              formatter={(value) => (
                <span style={{ color: "var(--fg-tertiary)" }}>{value}</span>
              )}
            />
            <Bar
              dataKey="me"
              name="나"
              fill="var(--brand)"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
              isAnimationActive={false}
            />
            <Bar
              dataKey="opp"
              name="상대 평균"
              fill="var(--fg-weak)"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {data.stats.map((stat) => {
          const diff = Math.round((stat.me - stat.opp) * 10) / 10;
          const isBetter = stat.lowerIsBetter ? diff < 0 : diff > 0;
          const diffClass =
            diff === 0
              ? "text-fg-tertiary"
              : isBetter
                ? "text-win"
                : "text-lose";
          return (
            <div
              key={stat.label}
              className="bg-surface-2 rounded-lg px-2 py-3 text-center"
            >
              <dt className="text-fg-tertiary text-xs">{stat.label}</dt>
              <dd className="text-fg mt-1 text-lg font-bold tabular-nums">
                {stat.me}
              </dd>
              <dd className={`text-xs font-semibold tabular-nums ${diffClass}`}>
                {diff === 0
                  ? "상대와 같음"
                  : `${diff > 0 ? "▲" : "▼"} ${Math.abs(diff)}`}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
