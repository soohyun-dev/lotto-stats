"use client";

import type { Period } from "@/lib/lotto/simulator";

const RECENT_YEARS = 10;
const OLDEST_BIRTH_YEAR = 1940;
const DEFAULT_BIRTH_YEAR = 1990;

type PeriodKind = Period["kind"];

interface PeriodSelectorProps {
  value: Period;
  onChange: (period: Period) => void;
  /** 선택 가능한 마지막 연도 (최신 회차 연도) */
  latestYear: number;
}

export function PeriodSelector({ value, onChange, latestYear }: PeriodSelectorProps) {
  const birthYear = value.kind === "since" ? value.year : DEFAULT_BIRTH_YEAR;
  const years = Array.from({ length: latestYear - OLDEST_BIRTH_YEAR + 1 }, (_, i) => latestYear - i);

  const selectKind = (kind: PeriodKind) => {
    if (kind === "all") onChange({ kind });
    else if (kind === "years") onChange({ kind, years: RECENT_YEARS });
    else onChange({ kind, year: birthYear });
  };

  const options: { kind: PeriodKind; label: string }[] = [
    { kind: "all", label: "1회부터" },
    { kind: "years", label: `최근 ${RECENT_YEARS}년` },
    { kind: "since", label: "태어난 해부터" },
  ];

  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-semibold text-zinc-700">기간</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.kind}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm ${
              value.kind === option.kind ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 text-zinc-700"
            }`}
          >
            <input
              type="radio"
              name="period"
              className="sr-only"
              checked={value.kind === option.kind}
              onChange={() => selectKind(option.kind)}
            />
            {option.label}
          </label>
        ))}
      </div>
      {value.kind === "since" && (
        <label className="flex items-center gap-2 text-sm text-zinc-700">
          태어난 해
          <select
            className="rounded-md border border-zinc-300 px-2 py-1"
            value={birthYear}
            onChange={(e) => onChange({ kind: "since", year: Number(e.target.value) })}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}년
              </option>
            ))}
          </select>
        </label>
      )}
    </fieldset>
  );
}
