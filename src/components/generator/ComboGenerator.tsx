"use client";

import Link from "next/link";
import { useState } from "react";
import { FunDisclaimer } from "@/components/FunDisclaimer";
import { CardTitle } from "@/components/ui/Card";
import { ResultPlaceholder } from "@/components/ui/ResultPlaceholder";
import { InputPanel, SplitLayout } from "@/components/ui/SplitLayout";
import { BallRow } from "@/components/LottoBall";
import { NumberLinks } from "@/components/NumberLinks";
import { SaveTicketButton } from "@/components/myNumbers/SaveTicketButton";
import { SelectField } from "@/components/SelectField";
import {
  generateCombos,
  type ConsecutiveRule,
  type GeneratorConditions,
  type GeneratorResult,
} from "@/lib/generator";
import { encodeShare } from "@/lib/lotto/simulator";
import { SUM_RANGES, sumRangeLabel } from "@/lib/lotto/stats";

const ANY = "any";
const COUNTS = [0, 1, 2, 3, 4, 5, 6];

const countOptions = (unit: string) => [
  { value: ANY, label: "상관없음" },
  ...COUNTS.map((n) => ({ value: String(n), label: `${n}${unit}` })),
];
const ODD_OPTIONS = [
  { value: ANY, label: "상관없음" },
  ...COUNTS.map((odd) => ({
    value: String(odd),
    label: `홀${odd} : 짝${6 - odd}`,
  })),
];
const SUM_OPTIONS = [
  { value: ANY, label: "상관없음" },
  ...SUM_RANGES.map((range, i) => ({
    value: String(i),
    label: sumRangeLabel(range),
  })),
];
const CONSECUTIVE_OPTIONS: { value: ConsecutiveRule; label: string }[] = [
  { value: "any", label: "상관없음" },
  { value: "none", label: "연속번호 없음" },
  { value: "some", label: "연속번호 포함" },
];

const parseCount = (value: string) => (value === ANY ? null : Number(value));

export function ComboGenerator({ hotNumbers }: { hotNumbers: number[] }) {
  const [odd, setOdd] = useState(ANY);
  const [sumIndex, setSumIndex] = useState(ANY);
  const [hot, setHot] = useState(ANY);
  const [consecutive, setConsecutive] = useState<ConsecutiveRule>("any");
  const [result, setResult] = useState<GeneratorResult | null>(null);

  const generate = () => {
    const conditions: GeneratorConditions = {
      oddCount: parseCount(odd),
      sumRange: sumIndex === ANY ? null : SUM_RANGES[Number(sumIndex)],
      hotCount: parseCount(hot),
      consecutive,
    };
    setResult(generateCombos(conditions, hotNumbers));
  };

  return (
    <SplitLayout>
      <InputPanel label="조건 선택">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <SelectField
            label="홀짝 비율"
            value={odd}
            options={ODD_OPTIONS}
            onChange={setOdd}
          />
          <SelectField
            label="합계 구간"
            value={sumIndex}
            options={SUM_OPTIONS}
            onChange={setSumIndex}
          />
          <SelectField
            label="빈출 번호 포함 개수"
            value={hot}
            options={countOptions("개")}
            onChange={setHot}
          />
          <SelectField
            label="연속번호"
            value={consecutive}
            options={CONSECUTIVE_OPTIONS}
            onChange={setConsecutive}
          />
        </div>
        <div className="space-y-1">
          <p className="text-xs text-zinc-500">
            빈출 번호 (1회부터 가장 많이 나온 10개)
          </p>
          <NumberLinks
            numbers={[...hotNumbers].sort((a, b) => a - b)}
            size="sm"
          />
        </div>
        <button
          type="button"
          onClick={generate}
          className="press w-full rounded-2xl bg-brand-strong py-4 font-bold text-white"
        >
          조합 만들기
        </button>
        <FunDisclaimer />
      </InputPanel>
      {result ? (
        <GeneratedCombos result={result} />
      ) : (
        <ResultPlaceholder text="조건을 고르고 '조합 만들기'를 누르세요." />
      )}
    </SplitLayout>
  );
}

function GeneratedCombos({ result }: { result: GeneratorResult }) {
  if (!result.combos.length) {
    return (
      <p className="rounded-card bg-white p-5 text-sm">
        이 조건을 모두 만족하는 조합을 찾지 못했어요. 조건을 조금 넓혀 보세요.
      </p>
    );
  }
  return (
    <section
      aria-live="polite"
      className="rounded-card min-w-0 bg-white p-5 lg:p-6"
    >
      <CardTitle title="추천 조합" />
      {result.incomplete && (
        <p className="-mt-2 mb-3 text-sm text-zinc-500">
          조건이 좁아서 {result.combos.length}개만 찾았어요.
        </p>
      )}
      <ol className="space-y-2">
        {result.combos.map((combo, i) => (
          <li
            key={combo.join("-")}
            className="flex flex-wrap items-center gap-3 rounded-2xl bg-canvas p-3"
          >
            <span className="w-5 text-sm text-zinc-500">
              {String.fromCharCode(65 + i)}
            </span>
            <BallRow numbers={combo} />
            <span className="ml-auto flex gap-3">
              <Link
                href={`/simulator/${encodeShare(combo, { kind: "all" })}`}
                className="text-xs text-zinc-500 underline"
              >
                1회부터 샀다면?
              </Link>
              <SaveTicketButton numbers={combo} variant="link" />
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
