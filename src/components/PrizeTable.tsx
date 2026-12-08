import { formatCount, formatWon, formatWonShort } from "@/lib/format";
import { PRIZE_RANKS, RANK_RULES } from "@/lib/lotto/ranks";
import type { Draw } from "@/lib/lotto/types";

/** 한 회차의 등수별 당첨자 수와 당첨금 */
export function PrizeTable({ draw }: { draw: Draw }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] text-sm">
        <thead className="border-b border-zinc-200 text-left text-zinc-500">
          <tr>
            <th className="py-2 font-medium">등수</th>
            <th className="py-2 font-medium">조건</th>
            <th className="py-2 text-right font-medium">당첨자</th>
            <th className="py-2 text-right font-medium">1인당 당첨금</th>
            <th className="py-2 text-right font-medium">총 당첨금</th>
          </tr>
        </thead>
        <tbody>
          {PRIZE_RANKS.map((rank) => {
            const winners = draw.winners[rank - 1];
            const prize = draw.prizes[rank - 1];
            return (
              <tr key={rank} className="border-b border-zinc-100">
                <td className="py-2 font-semibold">{rank}등</td>
                <td className="py-2 text-zinc-500">{RANK_RULES[rank]}</td>
                <td className="py-2 text-right tabular-nums">{formatCount(winners)}명</td>
                <td className="py-2 text-right tabular-nums">{winners ? formatWon(prize) : "당첨자 없음"}</td>
                <td className="py-2 text-right tabular-nums">{winners ? formatWonShort(prize * winners) : "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
