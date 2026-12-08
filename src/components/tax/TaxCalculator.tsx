"use client";

import { useState } from "react";
import { formatPercent, formatWon, formatWonShort } from "@/lib/format";
import { calculatePrizeTax, type PrizeTax } from "@/lib/tax";

export interface PrizePreset {
  label: string;
  amount: number;
}

const MAX_DIGITS = 13; // 조 단위까지

const digitsOnly = (text: string) => text.replace(/\D/g, "").slice(0, MAX_DIGITS);

export function TaxCalculator({ presets }: { presets: PrizePreset[] }) {
  const [digits, setDigits] = useState(String(presets[0]?.amount ?? ""));
  const prize = Number(digits || 0);
  const tax = calculatePrizeTax(prize);

  return (
    <div className="space-y-6">
      <section className="space-y-3 rounded-2xl border border-zinc-200 p-4">
        <label className="block space-y-1">
          <span className="text-sm font-semibold text-zinc-700">당첨금 (1인당, 세전)</span>
          <div className="flex items-center gap-2">
            <input
              inputMode="numeric"
              value={digits ? Number(digits).toLocaleString("ko-KR") : ""}
              onChange={(e) => setDigits(digitsOnly(e.target.value))}
              placeholder="예: 2,000,000,000"
              className="block w-full rounded-md border border-zinc-300 px-3 py-2 text-right text-lg tabular-nums"
            />
            <span className="text-zinc-600">원</span>
          </div>
        </label>
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setDigits(String(p.amount))}
              className="rounded-full border border-zinc-300 px-3 py-1.5 text-xs text-zinc-700"
            >
              {p.label}
            </button>
          ))}
        </div>
      </section>
      <TaxBreakdown tax={tax} />
    </div>
  );
}

function TaxBreakdown({ tax }: { tax: PrizeTax }) {
  const rows = [
    { label: "당첨금", value: tax.prize },
    { label: "소득세", value: -tax.incomeTax },
    { label: "지방소득세", value: -tax.localTax },
  ];
  return (
    <section aria-live="polite" className="space-y-3">
      <div className="rounded-2xl bg-zinc-900 p-5 text-white">
        <p className="text-sm text-zinc-300">실수령액</p>
        <p className="mt-1 text-3xl font-extrabold">{formatWonShort(tax.netAmount)}</p>
        <p className="mt-1 text-sm text-zinc-400">
          {formatWon(tax.netAmount)} · 세금 {formatPercent(tax.effectiveRate)}
        </p>
      </div>
      <table className="w-full text-sm">
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-zinc-100">
              <th className="py-2 text-left font-normal text-zinc-600">{row.label}</th>
              <td className="py-2 text-right tabular-nums">{formatWon(row.value)}</td>
            </tr>
          ))}
          <tr>
            <th className="py-2 text-left font-semibold">실수령액</th>
            <td className="py-2 text-right font-semibold tabular-nums">{formatWon(tax.netAmount)}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
