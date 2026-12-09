"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { BallRow, LottoBall } from "@/components/LottoBall";
import { SelectField } from "@/components/SelectField";
import { Card, CardTitle } from "@/components/ui/Card";
import { ResultPlaceholder } from "@/components/ui/ResultPlaceholder";
import { formatDateKo, formatWon, formatWonShort } from "@/lib/format";
import { compareDraws, parseCompareRounds, type DrawComparison } from "@/lib/lotto/compareDraws";
import type { Draw } from "@/lib/lotto/types";
import { useDraws } from "@/lib/lotto/useDraws";

const ROUNDS_PER_YEAR = 52;

/** 두 회차를 골라 나란히 비교한다. 고른 회차는 주소(?a=&b=)에 남아 그대로 공유된다 */
export function RoundCompare({ latestRound }: { latestRound: number }) {
  const searchParams = useSearchParams();
  const draws = useDraws();
  const { a, b } = parseCompareRounds(searchParams.get("a"), searchParams.get("b"), latestRound);

  const options = useMemo(
    () =>
      (draws ?? [])
        .slice()
        .reverse()
        .map((d) => ({ value: String(d.round), label: `${d.round}회 · ${formatDateKo(d.date)}` })),
    [draws],
  );

  // 회차 데이터는 1회부터 빠짐없이 이어져 있다(데이터 검증에서 보장)
  const drawA = draws?.[a - 1];
  const drawB = draws?.[b - 1];
  if (!drawA || !drawB) return <ResultPlaceholder text="회차 데이터를 불러오는 중…" />;
  const select = (next: { a: number; b: number }) => {
    // Next.js 가 history.replaceState 를 useSearchParams 와 맞춰 주므로 페이지를 다시 불러오지 않는다
    window.history.replaceState(null, "", `?a=${next.a}&b=${next.b}`);
  };
  const presets = [
    { label: "직전 회차와", b: a - 1 },
    { label: "1년 전과", b: a - ROUNDS_PER_YEAR },
    { label: "1회와", b: 1 },
  ].filter((p) => p.b >= 1 && p.b !== a);

  return (
    <div className="space-y-4 lg:space-y-5">
      <Card>
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <SelectField label="회차 A" value={String(a)} options={options} onChange={(v) => select({ a: Number(v), b })} />
          <button type="button" onClick={() => select({ a: b, b: a })} className="chip press justify-self-center">
            ⇄<span className="sr-only">두 회차 바꾸기</span>
          </button>
          <SelectField label="회차 B" value={String(b)} options={options} onChange={(v) => select({ a, b: Number(v) })} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {presets.map((p) => (
            <button key={p.label} type="button" onClick={() => select({ a, b: p.b })} className="chip press">
              {a}회를 {p.label}
            </button>
          ))}
        </div>
      </Card>

      <ComparisonView drawA={drawA} drawB={drawB} />
    </div>
  );
}

function ComparisonView({ drawA, drawB }: { drawA: Draw; drawB: Draw }) {
  const comparison = compareDraws(drawA, drawB);
  return (
    <section aria-live="polite" className="space-y-4 lg:space-y-5">
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <DrawCard draw={drawA} />
        <DrawCard draw={drawB} />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-5">
        <SharedSummary comparison={comparison} />
        <ComparisonTable drawA={drawA} drawB={drawB} comparison={comparison} />
      </div>
    </section>
  );
}

function DrawCard({ draw }: { draw: Draw }) {
  return (
    <Card>
      <CardTitle title={`${draw.round}회`} action={{ href: `/round/${draw.round}`, label: "회차 자세히" }} />
      <p className="mb-3 text-sm text-zinc-500">{formatDateKo(draw.date)} 추첨</p>
      <BallRow numbers={draw.numbers} bonus={draw.bonus} size="lg" />
    </Card>
  );
}

function SharedSummary({ comparison }: { comparison: DrawComparison }) {
  const { shared, bonusCrossed, roundGap, dayGap } = comparison;
  return (
    <Card>
      <CardTitle title={shared.length ? `겹친 번호 ${shared.length}개` : "겹친 번호 없음"} />
      {shared.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {shared.map((n) => (
            <Link key={n} href={`/number/${n}`}>
              <LottoBall number={n} />
              <span className="sr-only"> 번 통계 보기</span>
            </Link>
          ))}
        </div>
      )}
      <p className="text-sm text-zinc-600">
        {roundGap === 0 ? "같은 회차입니다." : `두 회차는 ${roundGap}회, ${dayGap.toLocaleString("ko-KR")}일 차이가 납니다.`}
        {bonusCrossed.length > 0 && ` 보너스 번호 ${bonusCrossed.join(", ")}은(는) 다른 회차에서 당첨번호로 나왔습니다.`}
      </p>
      <p className="mt-2 text-xs text-zinc-500">
        추첨은 매번 독립적이라 겹친 번호가 많다고 다음 회차에 다시 나올 가능성이 커지지는 않습니다.
      </p>
    </Card>
  );
}

interface ComparisonTableProps {
  drawA: Draw;
  drawB: Draw;
  comparison: DrawComparison;
}

function ComparisonTable({ drawA, drawB, comparison }: ComparisonTableProps) {
  const [pa, pb] = comparison.profiles;
  const firstWinners = (d: Draw) => (d.winners[0] ? `${d.winners[0]}명` : "없음");
  const firstPrize = (d: Draw) => (d.winners[0] ? formatWon(d.prizes[0]) : "-");
  const run = (n: number) => (n > 1 ? `${n}연속` : "없음");
  const rows: { label: string; values: [string, string] }[] = [
    { label: "1등 당첨자", values: [firstWinners(drawA), firstWinners(drawB)] },
    { label: "1등 1인당 당첨금", values: [firstPrize(drawA), firstPrize(drawB)] },
    { label: "2등 1인당 당첨금", values: [formatWon(drawA.prizes[1]), formatWon(drawB.prizes[1])] },
    { label: "총 판매금액", values: [formatWonShort(drawA.totalSales), formatWonShort(drawB.totalSales)] },
    { label: "홀 : 짝", values: [`${pa.oddCount} : ${pa.evenCount}`, `${pb.oddCount} : ${pb.evenCount}`] },
    { label: "저(1~22) : 고(23~45)", values: [`${pa.lowCount} : ${pa.highCount}`, `${pb.lowCount} : ${pb.highCount}`] },
    { label: "번호 합계", values: [String(pa.sum), String(pb.sum)] },
    { label: "연속번호", values: [run(pa.longestRun), run(pb.longestRun)] },
  ];
  return (
    <Card>
      <CardTitle title="항목별 비교" />
      <table className="num w-full text-sm">
        <caption className="sr-only">
          {drawA.round}회와 {drawB.round}회 항목별 비교
        </caption>
        <thead>
          <tr className="border-b border-zinc-100 text-left text-zinc-500">
            <th scope="col" className="py-2 font-semibold">항목</th>
            <th scope="col" className="py-2 text-right font-semibold">{drawA.round}회</th>
            <th scope="col" className="py-2 text-right font-semibold">{drawB.round}회</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row" className="py-2.5 pr-2 text-left font-normal text-zinc-600">{row.label}</th>
              <td className="py-2.5 text-right font-semibold">{row.values[0]}</td>
              <td className="py-2.5 pl-2 text-right font-semibold">{row.values[1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
