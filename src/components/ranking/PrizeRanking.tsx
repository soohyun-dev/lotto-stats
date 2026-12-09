"use client";

import Link from "next/link";
import { useState } from "react";
import { BallRow } from "@/components/LottoBall";
import { SelectField } from "@/components/SelectField";
import { formatCount, formatDateKo, formatWonShort } from "@/lib/format";
import { RANKING_CRITERIA, type RankedDraw, type RankingKey } from "@/lib/lotto/prizeRanking";

export const RANKING_LIMITS = [10, 30, 50, 100] as const;

const CRITERION_OPTIONS = RANKING_CRITERIA.map((c) => ({ value: c.key, label: c.label }));
const LIMIT_OPTIONS = RANKING_LIMITS.map((n) => ({ value: String(n), label: `${n}위까지` }));

/** rankings: 기준별로 최대 개수만큼 미리 계산된 순위 */
export function PrizeRanking({ rankings }: { rankings: Record<RankingKey, RankedDraw[]> }) {
  const [key, setKey] = useState<RankingKey>(RANKING_CRITERIA[0].key);
  const [limit, setLimit] = useState<string>(String(RANKING_LIMITS[0]));
  const visible = rankings[key].slice(0, Number(limit));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[1.6fr_1fr] gap-2 sm:max-w-md">
        <SelectField label="기준" value={key} options={CRITERION_OPTIONS} onChange={setKey} />
        <SelectField label="보기" value={limit} options={LIMIT_OPTIONS} onChange={setLimit} />
      </div>
      <ol className="divide-y divide-zinc-100" aria-live="polite">
        {visible.map(({ rank, draw }) => (
          <li key={draw.round} className="flex gap-3 py-3 lg:items-center lg:px-3">
            <span className="w-8 shrink-0 pt-0.5 text-right font-extrabold tabular-nums text-zinc-400">{rank}</span>
            <div className="min-w-0 flex-1 space-y-1.5 lg:grid lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-6 lg:space-y-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
                <Link href={`/round/${draw.round}`} className="font-bold hover:underline">
                  {draw.round}회 <span className="font-normal text-zinc-500">{formatDateKo(draw.date)}</span>
                </Link>
                <span className="font-bold tabular-nums">각 {formatWonShort(draw.prizes[0])}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <BallRow numbers={draw.numbers} size="sm" />
                <span className="text-xs text-zinc-500">
                  1등 {formatCount(draw.winners[0])}명 · 총 {formatWonShort(draw.prizes[0] * draw.winners[0])}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
