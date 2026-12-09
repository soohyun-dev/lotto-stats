import { formatCount, formatWon, formatWonShort } from "@/lib/format";
import { PENSION_PRIZES, prizeTotal, type PensionPrize } from "@/lib/pension/rules";
import type { PensionWinners } from "@/lib/pension/types";

function prizeText(prize: PensionPrize): string {
  if (prize.monthly) return `월 ${formatWonShort(prize.monthly.amount)}`;
  return formatWon(prize.lumpSum!);
}

/** 연금복권 등수별 조건·당첨금(세전). winners 를 주면 그 회차 당첨 매수도 */
export function PensionPrizeTable({ winners }: { winners?: PensionWinners | null }) {
  const showWinners = Boolean(winners);
  return (
    <table className="w-full text-sm">
      <thead className="border-b border-line text-left text-[13px] text-zinc-500">
        <tr>
          <th scope="col" className="py-2 font-medium">등수</th>
          <th scope="col" className="hidden py-2 font-medium sm:table-cell">조건</th>
          <th scope="col" className="py-2 text-right font-medium">당첨금 (세전)</th>
          {showWinners && <th scope="col" className="py-2 text-right font-medium">당첨</th>}
        </tr>
      </thead>
      <tbody>
        {PENSION_PRIZES.map((prize, i) => (
          <tr key={prize.label} className="border-b border-zinc-100 last:border-0">
            <th scope="row" className="py-3 text-left font-bold">
              {prize.label}
              <span className="block text-xs font-normal text-zinc-500 sm:hidden">{prize.rule}</span>
            </th>
            <td className="hidden py-3 text-zinc-500 sm:table-cell">{prize.rule}</td>
            <td className="num py-3 pl-3 text-right whitespace-nowrap">
              {prizeText(prize)}
              {prize.monthly && (
                <span className="block text-xs text-zinc-500">
                  {prize.monthly.years}년 · 총 {formatWonShort(prizeTotal(prize))}
                </span>
              )}
            </td>
            {showWinners && <td className="num py-3 pl-4 text-right whitespace-nowrap">{formatCount(winners![i])}매</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
