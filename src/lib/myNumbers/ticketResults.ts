import { matchCount, rankOf, type Rank } from "@/lib/lotto/simulator";
import type { Draw } from "@/lib/lotto/types";

export interface DrawResult {
  round: number;
  date: string;
  matched: number;
  bonusMatched: boolean;
  rank: Rank;
  /** 그 회차 해당 등수의 1인당 당첨금. 낙첨이거나 당첨자가 없던 등수면 null */
  prize: number | null;
}

export function drawResult(ticket: readonly number[], draw: Draw): DrawResult {
  const rank = rankOf(ticket, draw);
  const known = rank !== 0 && draw.winners[rank - 1] > 0;
  return {
    round: draw.round,
    date: draw.date,
    matched: matchCount(ticket, draw.numbers),
    bonusMatched: ticket.includes(draw.bonus),
    rank,
    prize: known ? draw.prizes[rank - 1] : null,
  };
}

export interface SinceSavedSummary {
  /** 저장한 날 이후 추첨된 회차 수 */
  rounds: number;
  /** 그동안 당첨된 회차 (최근 순) */
  wins: DrawResult[];
  /** 금액을 아는 당첨금 합계 */
  totalPrize: number;
}

/** 저장한 날(그날 추첨 포함) 이후 이 번호의 성적. draws 는 회차 오름차순 */
export function sinceSaved(ticket: readonly number[], draws: readonly Draw[], savedAt: string): SinceSavedSummary {
  const results = draws.filter((d) => d.date >= savedAt).map((d) => drawResult(ticket, d));
  const wins = results.filter((r) => r.rank !== 0).reverse();
  return {
    rounds: results.length,
    wins,
    totalPrize: wins.reduce((sum, w) => sum + (w.prize ?? 0), 0),
  };
}
