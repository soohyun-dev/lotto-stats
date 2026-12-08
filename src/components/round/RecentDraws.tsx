"use client";

import Link from "next/link";
import { useState } from "react";
import { BallRow } from "@/components/LottoBall";
import { SelectField } from "@/components/SelectField";
import { formatDateKo, formatWonShort } from "@/lib/format";
import type { Draw } from "@/lib/lotto/types";

export const RECENT_COUNT_OPTIONS = [10, 20, 30, 50, 100] as const;
const DEFAULT_COUNT = RECENT_COUNT_OPTIONS[0];

const SELECT_OPTIONS = RECENT_COUNT_OPTIONS.map((count) => ({ value: String(count), label: `최근 ${count}회차` }));

/** 최근 회차 당첨번호 목록. draws 는 최신 회차가 앞에 오도록 정렬된 상태로 받는다. */
export function RecentDraws({ draws }: { draws: Draw[] }) {
  const [count, setCount] = useState<string>(String(DEFAULT_COUNT));
  const visible = draws.slice(0, Number(count));

  return (
    <div className="space-y-4">
      <div className="max-w-[200px]">
        <SelectField label="보기" value={count} options={SELECT_OPTIONS} onChange={setCount} />
      </div>
      <ol className="divide-y divide-zinc-100" aria-live="polite">
        {visible.map((draw) => (
          <li key={draw.round} className="space-y-2 py-3">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <Link href={`/round/${draw.round}`} className="font-bold hover:underline">
                {draw.round}회
              </Link>
              <span className="text-zinc-500">{formatDateKo(draw.date)}</span>
            </div>
            <BallRow numbers={draw.numbers} bonus={draw.bonus} size="sm" />
            <p className="text-xs text-zinc-500">{firstPrizeText(draw)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function firstPrizeText(draw: Draw): string {
  const [winners] = draw.winners;
  return winners ? `1등 ${winners}명 · 각 ${formatWonShort(draw.prizes[0])}` : "1등 당첨자 없음";
}
