import { describe, expect, it } from "vitest";
import { carryoverCount, rankDraws } from "./prizeRanking";
import type { Draw } from "./types";

const mk = (round: number, prize: number, winners: number): Draw => ({
  round, date: "2020-01-01", numbers: [1, 2, 3, 4, 5, 6], bonus: 7,
  winners: [winners, 1, 1, 1, 1], prizes: [prize, 1, 1, 1, 1], totalSales: 1,
});

const draws = [mk(1, 0, 0), mk(2, 300, 1), mk(3, 100, 5), mk(4, 300, 2), mk(5, 200, 5)];

describe("rankDraws", () => {
  it("1인당 당첨금 높은 순, 같은 값은 같은 순위·이른 회차 먼저, 이월 회차 제외", () => {
    expect(rankDraws(draws, "prize-high", 10).map((r) => [r.rank, r.draw.round])).toEqual([[1, 2], [1, 4], [3, 5], [4, 3]]);
  });
  it("낮은 순", () => expect(rankDraws(draws, "prize-low", 2).map((r) => r.draw.round)).toEqual([3, 5]));
  it("당첨자 많은 순", () => expect(rankDraws(draws, "winners", 3).map((r) => [r.rank, r.draw.round])).toEqual([[1, 3], [1, 5], [3, 4]]));
  it("총 당첨금(1인당×인원) 순", () => expect(rankDraws(draws, "total", 1)[0].draw.round).toBe(5));
  it("이월 회차 수", () => expect(carryoverCount(draws)).toBe(1));
});
