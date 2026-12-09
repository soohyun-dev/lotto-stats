"use client";

import { LottoBall } from "./LottoBall";
import { NUMBERS } from "@/lib/lotto/stats";

export const TICKET_SIZE = 6;

interface NumberPickerProps {
  selected: readonly number[];
  onChange: (next: number[]) => void;
  max?: number;
}

/** 1~45 번호판. 최대 max 개까지 고를 수 있다. */
export function NumberPicker({ selected, onChange, max = TICKET_SIZE }: NumberPickerProps) {
  const toggle = (n: number) => {
    if (selected.includes(n)) onChange(selected.filter((x) => x !== n));
    else if (selected.length < max) onChange([...selected, n].sort((a, b) => a - b));
  };
  const isFull = selected.length >= max;

  return (
    <div className="grid grid-cols-9 gap-1.5 sm:gap-2" role="group" aria-label="번호 선택">
      {NUMBERS.map((n) => {
        const isSelected = selected.includes(n);
        return (
          <button
            key={n}
            type="button"
            onClick={() => toggle(n)}
            disabled={!isSelected && isFull}
            aria-pressed={isSelected}
            className="flex aspect-square items-center justify-center rounded-full disabled:cursor-not-allowed"
          >
            {isSelected ? (
              <LottoBall number={n} size="md" />
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-canvas text-sm font-semibold text-zinc-600 tabular-nums">
                {n}
              </span>
            )}
            <span className="sr-only"> 번</span>
          </button>
        );
      })}
    </div>
  );
}
