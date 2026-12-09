"use client";

import Link from "next/link";
import { useState } from "react";
import {
  SimpleBarChart,
  type BarDatum,
} from "@/components/charts/SimpleBarChart";
import { NumberLinks } from "@/components/NumberLinks";
import { formatPercent } from "@/lib/format";
import type { PeriodStats } from "@/lib/lotto/periodStats";
import type { Bucket } from "@/lib/lotto/stats";
import { Card, CardTitle } from "@/components/ui/Card";

const RANKING_PREVIEW = 10;

const formatTimes = (n: number) => `${n}회`;
const bucketsToBars = (buckets: Bucket[]): BarDatum[] =>
  buckets.map((b) => ({
    label: b.label,
    value: b.count,
    tick: shortTick(b.label),
  }));

/** "81~100" → "~100", "80 이하" → "~80", "201 이상" → "201~" (좁은 화면에서 축 글자가 겹치지 않게) */
function shortTick(label: string): string {
  const range = /^(\d+)~(\d+)$/.exec(label);
  if (range) return `~${range[2]}`;
  return label.replace(/^(\d+) 이하$/, "~$1").replace(/^(\d+) 이상$/, "$1~");
}

export function StatsDashboard({ periods }: { periods: PeriodStats[] }) {
  const [selectedKey, setSelectedKey] = useState(periods[0].key);
  const stats = periods.find((p) => p.key === selectedKey) ?? periods[0];

  return (
    <div className="space-y-4 lg:space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <PeriodTabs
          periods={periods}
          selectedKey={stats.key}
          onSelect={setSelectedKey}
        />
        <p className="text-sm text-zinc-500">
          {stats.fromRound}회~{stats.toRound}회 당첨번호 기준 (보너스 제외)
        </p>
      </div>

      <Card>
        <CardTitle title="번호별 출현 횟수" />
        <SimpleBarChart
          data={stats.countsByNumber.map((c) => ({
            label: String(c.number),
            value: c.count,
          }))}
          formatValue={formatTimes}
          labelHeader="번호"
          valueHeader="출현"
          ariaLabel={`${stats.label} 번호별 출현 횟수 막대 차트`}
          tickInterval={4}
        />
      </Card>

      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
        <Card>
          <CardTitle title="많이·적게 나온 번호" />
          <RankingLists stats={stats} />
        </Card>
        <Card>
          <CardTitle title="같이 자주 나온 번호 쌍" />
          <ol className="grid gap-2 sm:grid-cols-2">
            {stats.topPairs.map((p, i) => (
              <li
                key={p.pair.join("-")}
                className="flex items-center gap-3 rounded-2xl bg-canvas px-3 py-2"
              >
                <span className="w-6 text-sm text-zinc-500">{i + 1}</span>
                <NumberLinks numbers={p.pair} size="sm" />
                <span className="ml-auto text-sm tabular-nums">
                  {p.count}회
                </span>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:gap-5">
        <DistributionSection
          title="홀짝 비율"
          buckets={stats.oddEven}
          labelHeader="홀:짝"
        />
        <DistributionSection
          title="저(1~22)·고(23~45) 비율"
          buckets={stats.lowHigh}
          labelHeader="저:고"
        />
        <DistributionSection
          title="당첨번호 합계 구간"
          buckets={stats.sumRanges}
          labelHeader="합계"
        />
        <DistributionSection
          title="연속번호 출현"
          buckets={stats.consecutive}
          labelHeader="연속"
        />
      </div>
    </div>
  );
}

function PeriodTabs({
  periods,
  selectedKey,
  onSelect,
}: {
  periods: PeriodStats[];
  selectedKey: string;
  onSelect: (key: PeriodStats["key"]) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="기간"
      className="inline-flex gap-1 self-start rounded-2xl bg-zinc-200/70 p-1"
    >
      {periods.map((p) => (
        <button
          key={p.key}
          type="button"
          role="tab"
          aria-selected={p.key === selectedKey}
          onClick={() => onSelect(p.key)}
          className={`press rounded-xl px-3.5 py-2 text-sm font-semibold ${
            p.key === selectedKey
              ? "bg-white text-ink shadow-sm"
              : "text-zinc-600 hover:text-ink"
          }`}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}

function RankingLists({ stats }: { stats: PeriodStats }) {
  const most = stats.ranking.slice(0, RANKING_PREVIEW);
  const least = stats.ranking.slice(-RANKING_PREVIEW).reverse();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <RankingList title="많이 나온 번호" items={most} />
      <RankingList title="적게 나온 번호" items={least} />
    </div>
  );
}

function RankingList({
  title,
  items,
}: {
  title: string;
  items: PeriodStats["ranking"];
}) {
  return (
    <div>
      <h3 className="mb-1 text-[13px] font-semibold text-zinc-500">{title}</h3>
      <ol className="divide-y divide-zinc-100 text-sm">
        {items.map((item) => (
          <li
            key={item.number}
            className="flex items-center justify-between py-1.5"
          >
            <Link href={`/number/${item.number}`} className="hover:underline">
              {item.number}번
            </Link>
            <span className="tabular-nums">{item.count}회</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function DistributionSection({
  title,
  buckets,
  labelHeader,
}: {
  title: string;
  buckets: Bucket[];
  labelHeader: string;
}) {
  const top = buckets.reduce((a, b) => (b.count > a.count ? b : a));
  return (
    <Card>
      <CardTitle title={title} />
      <p className="-mt-2 mb-2 text-sm text-zinc-600">
        가장 많은 경우: <strong>{top.label}</strong> ({formatPercent(top.ratio)}
        )
      </p>
      <SimpleBarChart
        data={bucketsToBars(buckets)}
        formatValue={formatTimes}
        labelHeader={labelHeader}
        valueHeader="회차 수"
        ariaLabel={`${title} 분포 막대 차트`}
        height={180}
      />
    </Card>
  );
}
