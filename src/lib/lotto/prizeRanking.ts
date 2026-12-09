import type { Draw } from "./types";

export type RankingKey = "prize-high" | "prize-low" | "winners" | "total";

interface RankingCriterion {
  key: RankingKey;
  label: string;
  /** 순위를 매기는 값 */
  valueOf: (draw: Draw) => number;
  order: "desc" | "asc";
}

const firstPrize = (draw: Draw) => draw.prizes[0];
const firstWinners = (draw: Draw) => draw.winners[0];

export const RANKING_CRITERIA: readonly RankingCriterion[] = [
  { key: "prize-high", label: "1인당 당첨금 높은 순", valueOf: firstPrize, order: "desc" },
  { key: "prize-low", label: "1인당 당첨금 낮은 순", valueOf: firstPrize, order: "asc" },
  { key: "winners", label: "1등 당첨자 많은 순", valueOf: firstWinners, order: "desc" },
  { key: "total", label: "1등 총 당첨금 많은 순", valueOf: (d) => firstPrize(d) * firstWinners(d), order: "desc" },
];

export interface RankedDraw {
  rank: number;
  draw: Draw;
}

export const criterionOf = (key: RankingKey) => RANKING_CRITERIA.find((c) => c.key === key) ?? RANKING_CRITERIA[0];

/**
 * 1등 당첨자가 있던 회차의 순위. 값이 같으면 같은 순위(1, 2, 2, 4)를 주고 이른 회차를 앞에 둔다.
 * 당첨자가 없어 이월된 회차는 1인당 당첨금이 0이라 뺀다.
 */
export function rankDraws(draws: readonly Draw[], key: RankingKey, limit: number): RankedDraw[] {
  const { valueOf, order } = criterionOf(key);
  const direction = order === "desc" ? -1 : 1;
  const sorted = draws
    .filter((d) => firstWinners(d) > 0)
    .sort((a, b) => direction * (valueOf(a) - valueOf(b)) || a.round - b.round);

  const ranked: RankedDraw[] = [];
  for (const [index, draw] of sorted.slice(0, limit).entries()) {
    const previous = ranked[index - 1];
    const tied = previous && valueOf(previous.draw) === valueOf(draw);
    ranked.push({ rank: tied ? previous.rank : index + 1, draw });
  }
  return ranked;
}

/** 1등 당첨자 없이 이월된 회차 수 */
export const carryoverCount = (draws: readonly Draw[]) => draws.filter((d) => firstWinners(d) === 0).length;
