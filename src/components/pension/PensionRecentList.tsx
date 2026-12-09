"use client";

import Link from "next/link";
import { useState } from "react";
import { SelectField } from "@/components/SelectField";
import { formatDateKo } from "@/lib/format";
import type { PensionDraw } from "@/lib/pension/types";
import { PensionNumber } from "./PensionNumber";

const COUNT_OPTIONS = [10, 20, 30, 50, 100] as const;
const SELECT_OPTIONS = COUNT_OPTIONS.map((count) => ({ value: String(count), label: `최근 ${count}회차` }));

/** 최근 회차 연금복권 당첨번호. draws 는 최신 회차가 앞 */
export function PensionRecentList({ draws }: { draws: PensionDraw[] }) {
  const [count, setCount] = useState<string>(String(COUNT_OPTIONS[0]));
  return (
    <div className="space-y-4">
      <div className="max-w-[220px]">
        <SelectField label="보기" value={count} options={SELECT_OPTIONS} onChange={setCount} />
      </div>
      <ol className="divide-y divide-zinc-100" aria-live="polite">
        {draws.slice(0, Number(count)).map((d) => (
          <li key={d.round}>
            <Link
              href={`/pension/${d.round}`}
              className="press grid gap-2 rounded-2xl py-3 sm:grid-cols-[80px_150px_1fr] sm:items-center sm:gap-4 lg:px-3 lg:hover:bg-zinc-50"
            >
              <span className="flex items-baseline justify-between gap-2 text-sm sm:contents">
                <span className="font-bold">{d.round}회</span>
                <span className="text-zinc-500">{formatDateKo(d.date)}</span>
              </span>
              <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <PensionNumber group={d.group} number={d.number} size="sm" />
                <span className="flex items-center gap-1.5 text-xs text-zinc-500">
                  보너스 <PensionNumber group={null} number={d.bonus} size="sm" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
