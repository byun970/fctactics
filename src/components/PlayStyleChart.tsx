import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { matchDetailQueryOptions } from "@/hooks/useUserMatches";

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

export function PlayStyleChart({ matchIds, ouid }: PlayStyleChartProps) {
  // MatchItem 과 같은 queryKey 를 사용하므로 추가 요청 없이 캐시를 공유
  const results = useQueries({
    queries: matchIds.map((id) => matchDetailQueryOptions(id)),
  });

  const loadedCount = results.filter((r) => r.data).length;

  const data = useMemo(() => {
    const total = {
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
      wins: 0,
      possession: 0,
      matches: 0,
    };

    for (const { data: match } of results) {
      const mine = match?.matchInfo.find((m) => m.ouid === ouid);
      if (!mine) continue;
      total.matches += 1;
      total.possession += mine.matchDetail?.possession ?? 0;
      total.foul += mine.matchDetail?.foul ?? 0;
      if (mine.matchDetail?.matchResult === "승") total.wins += 1;
      for (const player of mine.player ?? []) {
        if (!player.status) continue;
        total.shoot += player.status.shoot;
        total.effectiveShoot += player.status.effectiveShoot;
        total.goal += player.status.goal;
        total.passTry += player.status.passTry;
        total.passSuccess += player.status.passSuccess;
        total.dribbleTry += player.status.dribbleTry;
        total.dribbleSuccess += player.status.dribbleSuccess;
        total.assist += player.status.assist;
        total.tackle += player.status.tackle;
        total.block += player.status.block;
      }
    }

    if (total.matches === 0) return null;

    const avg = (v: number) => Math.round((v / total.matches) * 10) / 10;

    const bars = [
      { name: "유효 슈팅률", value: rate(total.effectiveShoot, total.shoot) },
      { name: "골 결정력", value: rate(total.goal, total.shoot) },
      { name: "패스 성공률", value: rate(total.passSuccess, total.passTry) },
      {
        name: "드리블 성공률",
        value: rate(total.dribbleSuccess, total.dribbleTry),
      },
      {
        name: "평균 점유율",
        value: avg(total.possession),
      },
      { name: "승률", value: rate(total.wins, total.matches) },
    ];

    const stats = [
      { label: "경기당 득점", value: avg(total.goal) },
      { label: "경기당 도움", value: avg(total.assist) },
      { label: "경기당 슈팅", value: avg(total.shoot) },
      { label: "경기당 태클", value: avg(total.tackle) },
      { label: "경기당 블락", value: avg(total.block) },
      { label: "경기당 파울", value: avg(total.foul) },
    ];

    return { bars, stats };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedCount, ouid]);

  if (!data) return null;

  return (
    <section className="bg-surface-1 border-line rounded-xl border p-4 sm:p-6">
      <div className="mb-4 flex items-baseline gap-2">
        <h2 className="text-fg text-lg font-bold">플레이 스타일</h2>
        <span className="text-fg-tertiary text-xs">
          최근 {loadedCount}경기 기준
        </span>
      </div>

      <div className="h-60">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.bars} margin={{ top: 8, right: 8, left: -12 }}>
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
              tick={{ fill: "var(--fg-weak)" }}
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
              itemStyle={{ color: "var(--brand)" }}
            />
            <Bar
              dataKey="value"
              name="비율"
              fill="var(--brand)"
              radius={[4, 4, 0, 0]}
              maxBarSize={48}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {data.stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-surface-2 rounded-lg px-2 py-3 text-center"
          >
            <dt className="text-fg-tertiary text-xs">{stat.label}</dt>
            <dd className="text-fg mt-1 text-lg font-bold tabular-nums">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
