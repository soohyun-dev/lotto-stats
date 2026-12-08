export const PRIZE_RANKS = [1, 2, 3, 4, 5] as const;
export type PrizeRank = (typeof PRIZE_RANKS)[number];

export const RANK_RULES: Record<PrizeRank, string> = {
  1: "6개 일치",
  2: "5개 + 보너스",
  3: "5개 일치",
  4: "4개 일치",
  5: "3개 일치",
};
