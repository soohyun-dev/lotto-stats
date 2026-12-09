import { PENSION_DIGITS, PENSION_GROUPS, PENSION_TICKET_PRICE, pensionRankOf, prizeOf, prizeTotal, type PensionRank, type PensionTicket } from "./rules";
import type { PensionDraw } from "./types";

/** 1등 번호의 자리별(왼쪽부터) 숫자 0~9 출현 횟수. [자리][숫자] */
export function digitFrequency(draws: readonly PensionDraw[]): number[][] {
  const table = Array.from({ length: PENSION_DIGITS }, () => new Array<number>(10).fill(0));
  for (const d of draws) [...d.number].forEach((ch, position) => table[position][Number(ch)]++);
  return table;
}

/** 1등 조별 횟수 (1~5조 순서) */
export function groupFrequency(draws: readonly PensionDraw[]): { group: number; count: number }[] {
  return PENSION_GROUPS.map((group) => ({ group, count: draws.filter((d) => d.group === group).length }));
}

export interface PensionWin {
  round: number;
  date: string;
  rank: PensionRank;
}

export const PENSION_RANK_ORDER: PensionRank[] = [1, 2, "bonus", 3, 4, 5, 6, 7];

export interface PensionHistory {
  games: number;
  spent: number;
  /** 등수별 당첨 횟수 */
  counts: Map<PensionRank, number>;
  /** 높은 등수 → 최근 순 */
  wins: PensionWin[];
  /** 받았을 당첨금 합계(연금식은 지급 기간 전체 합, 세전) */
  totalPrize: number;
}

/** 이 번호를 1회부터 매주 한 장씩 샀다면 */
export function pensionHistory(draws: readonly PensionDraw[], ticket: PensionTicket): PensionHistory {
  const counts = new Map<PensionRank, number>();
  const wins: PensionWin[] = [];
  let totalPrize = 0;
  for (const d of draws) {
    const rank = pensionRankOf(ticket, d);
    if (rank === null) continue;
    counts.set(rank, (counts.get(rank) ?? 0) + 1);
    wins.push({ round: d.round, date: d.date, rank });
    totalPrize += prizeTotal(prizeOf(rank));
  }
  const order = (rank: PensionRank) => PENSION_RANK_ORDER.indexOf(rank);
  wins.sort((a, b) => order(a.rank) - order(b.rank) || b.round - a.round);
  return { games: draws.length, spent: draws.length * PENSION_TICKET_PRICE, counts, wins, totalPrize };
}
