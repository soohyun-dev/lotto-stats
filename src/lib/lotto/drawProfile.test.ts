import { describe, expect, it } from "vitest";
import { drawProfile, similarDraws } from "./drawProfile";
import type { Draw } from "./types";

const mk = (round: number, numbers: number[]): Draw => ({
  round, date: "2020-01-01", numbers: numbers as Draw["numbers"], bonus: 45, winners: [1, 1, 1, 1, 1], prizes: [1, 1, 1, 1, 1], totalSales: 1,
});

describe("drawProfile", () => {
  it("1253회(6,12,16,20,32,41)", () => {
    expect(drawProfile(mk(1253, [6, 12, 16, 20, 32, 41]))).toEqual({
      oddCount: 1, evenCount: 5, lowCount: 4, highCount: 2, sum: 127, longestRun: 1,
    });
  });
});

describe("similarDraws", () => {
  const target = mk(10, [1, 2, 3, 4, 5, 6]);
  const all = [mk(1, [1, 2, 3, 4, 40, 41]), mk(2, [1, 2, 3, 40, 41, 42]), mk(3, [1, 2, 40, 41, 42, 43]), mk(4, [1, 2, 3, 4, 42, 43]), target];
  it("많이 겹친 순, 같으면 최근 순, 3개 미만 제외, 자기 자신 제외", () => {
    expect(similarDraws(all, target).map((s) => [s.draw.round, s.shared])).toEqual([
      [4, [1, 2, 3, 4]], [1, [1, 2, 3, 4]], [2, [1, 2, 3]],
    ]);
  });
});
