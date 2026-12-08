"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_THEME } from "./chartTheme";

export interface BarDatum {
  label: string;
  value: number;
  /** 축에 쓸 짧은 라벨 (없으면 label) */
  tick?: string;
}

interface SimpleBarChartProps {
  data: BarDatum[];
  /** 툴팁·표에 쓰는 값 표기 */
  formatValue: (value: number) => string;
  /** 표 보기의 열 이름 */
  labelHeader: string;
  valueHeader: string;
  /** 접근성용 차트 설명 */
  ariaLabel: string;
  height?: number;
  /** x축 눈금 간격(0 = 모두 표시) */
  tickInterval?: number;
}

/** 시리즈 하나짜리 막대 차트 + 표 보기 */
export function SimpleBarChart({
  data,
  formatValue,
  labelHeader,
  valueHeader,
  ariaLabel,
  height = 200,
  tickInterval = 0,
}: SimpleBarChartProps) {
  const tickByLabel = new Map(data.map((d) => [d.label, d.tick ?? d.label]));
  return (
    <figure className="space-y-2">
      <div role="img" aria-label={ariaLabel} style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -20 }} barCategoryGap={2}>
            <CartesianGrid vertical={false} stroke={CHART_THEME.grid} />
            <XAxis
              dataKey="label"
              tickFormatter={(label: string) => tickByLabel.get(label) ?? label}
              interval={tickInterval}
              tick={{ fontSize: 11, fill: CHART_THEME.axisText }}
              tickLine={false}
              axisLine={{ stroke: CHART_THEME.grid }}
            />
            <YAxis tick={{ fontSize: 11, fill: CHART_THEME.axisText }} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip
              cursor={{ fill: "rgba(37,125,224,0.08)" }}
              content={({ active, payload, label }) => (
                <ChartTooltip active={active} value={payload?.[0]?.value} label={label} formatValue={formatValue} />
              )}
            />
            <Bar dataKey="value" isAnimationActive={false} fill={CHART_THEME.series} radius={[CHART_THEME.barRadius, CHART_THEME.barRadius, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer text-zinc-500">표로 보기</summary>
        <table className="mt-2 w-full">
          <thead className="text-left text-zinc-500">
            <tr>
              <th className="py-1 font-medium">{labelHeader}</th>
              <th className="py-1 text-right font-medium">{valueHeader}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.label} className="border-t border-zinc-100">
                <td className="py-1">{d.label}</td>
                <td className="py-1 text-right tabular-nums">{formatValue(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

interface ChartTooltipProps {
  active?: boolean;
  value: unknown;
  label?: string | number;
  formatValue: (value: number) => string;
}

function ChartTooltip({ active, value, label, formatValue }: ChartTooltipProps) {
  if (!active || value === undefined) return null;
  return (
    <div className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs shadow-sm">
      <div className="text-zinc-500">{label}</div>
      <div className="font-semibold tabular-nums text-zinc-900">{formatValue(Number(value))}</div>
    </div>
  );
}
