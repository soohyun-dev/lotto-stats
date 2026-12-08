import Link from "next/link";
import { BallRow } from "@/components/LottoBall";
import { formatCount, formatDateKo, formatSignedPercent, formatWon, formatWonShort } from "@/lib/format";
import type { Match, SimulationResult, Win } from "@/lib/lotto/simulator";

const RANKS = [1, 2, 3, 4, 5] as const;
const RANK_RULES: Record<(typeof RANKS)[number], string> = {
  1: "6개 일치",
  2: "5개 + 보너스",
  3: "5개 일치",
  4: "4개 일치",
  5: "3개 일치",
};
/** 당첨 내역에 개별로 보여줄 최저 등수 (5등은 너무 많아 횟수만) */
const LISTED_LOWEST_RANK = 4;

export function SimulationReport({ result }: { result: SimulationResult }) {
  if (result.games === 0) {
    return <p className="rounded-lg bg-zinc-50 p-4 text-sm text-zinc-600">선택한 기간에 추첨된 회차가 없습니다.</p>;
  }
  return (
    <div className="space-y-6">
      <Summary result={result} />
      <RankTable result={result} />
      <ClosestMisses matches={result.closest} ticket={result.ticket} />
      <WinList wins={result.wins} />
    </div>
  );
}

function Summary({ result }: { result: SimulationResult }) {
  const profit = result.totalPrize - result.spent;
  return (
    <section aria-label="요약" className="rounded-2xl bg-zinc-900 p-5 text-white">
      <p className="text-sm text-zinc-300">
        {result.fromRound}회~{result.toRound}회, {formatCount(result.games)}주 동안 매주 1,000원씩
      </p>
      <p className={`mt-2 text-4xl font-extrabold ${profit >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
        {formatSignedPercent(result.returnRate)}
      </p>
      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <SummaryItem label="총 구매액" value={formatWonShort(result.spent)} />
        <SummaryItem label="총 당첨금" value={formatWonShort(result.totalPrize)} />
        <SummaryItem label="손익" value={formatWonShort(profit)} />
      </dl>
      {result.unknownPrizeWins > 0 && (
        <p className="mt-3 text-xs text-zinc-400">
          당첨자가 없던 등수에 당첨된 {result.unknownPrizeWins}회는 실제 당첨금을 알 수 없어 합계에서 뺐습니다.
        </p>
      )}
    </section>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-zinc-400">{label}</dt>
      <dd className="mt-0.5 font-semibold">{value}</dd>
    </div>
  );
}

function RankTable({ result }: { result: SimulationResult }) {
  const prizeSum = (rank: number) =>
    result.wins.filter((w) => w.rank === rank).reduce((sum, w) => sum + (w.prize ?? 0), 0);
  return (
    <section>
      <h2 className="mb-2 text-lg font-bold">등수별 당첨</h2>
      <table className="w-full text-sm">
        <thead className="border-b border-zinc-200 text-left text-zinc-500">
          <tr>
            <th className="py-2 font-medium">등수</th>
            <th className="py-2 font-medium">조건</th>
            <th className="py-2 text-right font-medium">횟수</th>
            <th className="py-2 text-right font-medium">당첨금</th>
          </tr>
        </thead>
        <tbody>
          {RANKS.map((rank) => (
            <tr key={rank} className="border-b border-zinc-100">
              <td className="py-2 font-semibold">{rank}등</td>
              <td className="py-2 text-zinc-500">{RANK_RULES[rank]}</td>
              <td className="py-2 text-right tabular-nums">{formatCount(result.rankCounts[rank])}회</td>
              <td className="py-2 text-right tabular-nums">{formatWonShort(prizeSum(rank))}</td>
            </tr>
          ))}
          <tr>
            <td className="py-2 text-zinc-500" colSpan={2}>낙첨</td>
            <td className="py-2 text-right tabular-nums text-zinc-500">{formatCount(result.rankCounts[0])}회</td>
            <td />
          </tr>
        </tbody>
      </table>
    </section>
  );
}

function ClosestMisses({ matches, ticket }: { matches: Match[]; ticket: number[] }) {
  if (!matches.length) return null;
  return (
    <section>
      <h2 className="mb-2 text-lg font-bold">가장 아깝게 놓친 회차</h2>
      <ul className="space-y-2">
        {matches.map((m) => (
          <li key={m.round} className="rounded-lg border border-zinc-200 p-3">
            <div className="mb-2 flex items-baseline justify-between text-sm">
              <Link href={`/round/${m.round}`} className="font-semibold underline-offset-2 hover:underline">
                {m.round}회
              </Link>
              <span className="text-zinc-500">
                {m.matched}개 일치{m.bonusMatched ? " + 보너스" : ""} · {formatDateKo(m.date)}
              </span>
            </div>
            <BallRow numbers={m.numbers} bonus={m.bonus} size="sm" highlight={ticket} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function WinList({ wins }: { wins: Win[] }) {
  const listed = wins.filter((w) => w.rank <= LISTED_LOWEST_RANK);
  if (!listed.length) return null;
  return (
    <section>
      <h2 className="mb-2 text-lg font-bold">당첨 내역 (1~{LISTED_LOWEST_RANK}등)</h2>
      <ul className="divide-y divide-zinc-100 text-sm">
        {listed.map((w) => (
          <li key={w.round} className="flex justify-between py-2">
            <Link href={`/round/${w.round}`} className="hover:underline">
              {w.round}회 <span className="text-zinc-500">({formatDateKo(w.date)})</span>
            </Link>
            <span>
              <strong>{w.rank}등</strong> {w.prize === null ? "당첨금 정보 없음" : formatWon(w.prize)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
