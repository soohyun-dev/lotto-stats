import { formatCount, formatWon, formatWonShort } from "@/lib/format";
import { PRIZE_RANKS, RANK_RULES } from "@/lib/lotto/ranks";
import type { Draw } from "@/lib/lotto/types";

/** 한 회차의 등수별 당첨자 수와 당첨금. 좁은 화면에서는 조건을 등수 아래에 두고 1인당 금액을 줄여 써서 가로 스크롤 없이 보인다 */
export function PrizeTable({ draw }: { draw: Draw }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-line text-left text-[13px] text-zinc-500">
          <tr>
            <th className="py-2 font-medium">등수</th>
            <th className="hidden py-2 font-medium sm:table-cell">조건</th>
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
              <tr key={rank} className="border-b border-zinc-100 last:border-0">
                <td className="py-3 font-bold">
                  {rank}등
                  <span className="block text-xs font-normal text-zinc-500 sm:hidden">{RANK_RULES[rank]}</span>
                </td>
                <td className="hidden py-3 text-zinc-500 sm:table-cell">{RANK_RULES[rank]}</td>
                <td className="py-3 text-right tabular-nums">{formatCount(winners)}명</td>
                <td className="py-3 text-right tabular-nums">
                  {winners ? (
                    <>
                      <span className="sm:hidden">{formatWonShort(prize)}</span>
                      <span className="hidden sm:inline">{formatWon(prize)}</span>
                    </>
                  ) : (
                    "당첨자 없음"
                  )}
                </td>
                <td className="py-3 text-right tabular-nums">{winners ? formatWonShort(prize * winners) : "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
