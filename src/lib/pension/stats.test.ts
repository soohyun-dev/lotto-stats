import { describe, expect, it } from "vitest";
import realData from "../../../data/pension.json";
import { digitFrequency, groupFrequency, pensionHistory } from "./stats";
import type { PensionDraw } from "./types";

const draw = (round: number, group: number, number: string, bonus = "999999"): PensionDraw => ({
  round,
  date: `2026-01-${String(round).padStart(2, "0")}`,
  group,
  number,
  bonus,
  winners: null,
});

const DRAWS = [draw(1, 1, "123456"), draw(2, 3, "923456"), draw(3, 3, "000001", "123456")];

describe("digitFrequency", () => {
  it("자리별 숫자 횟수", () => {
    const table = digitFrequency(DRAWS);
    expect(table[0][1]).toBe(1);
    expect(table[0][9]).toBe(1);
    expect(table[0][0]).toBe(1);
    expect(table[5][6]).toBe(2);
    expect(table.every((row) => row.reduce((a, b) => a + b) === 3)).toBe(true);
  });
});

describe("groupFrequency", () => {
  it("1~5조 모두 나온다", () => {
    expect(groupFrequency(DRAWS)).toEqual([
      { group: 1, count: 1 },
      { group: 2, count: 0 },
      { group: 3, count: 2 },
      { group: 4, count: 0 },
      { group: 5, count: 0 },
    ]);
  });
});

describe("pensionHistory", () => {
  it("높은 등수 순, 당첨금은 연금 총액으로", () => {
    const history = pensionHistory(DRAWS, { group: 1, number: "123456" });
    expect(history.wins.map((w) => [w.round, w.rank])).toEqual([
      [1, 1],
      [3, "bonus"],
      [2, 3],
    ]);
    expect(history.totalPrize).toBe(1_680_000_000 + 120_000_000 + 1_000_000);
    expect(history.spent).toBe(3000);
  });
});

describe("실제 데이터", () => {
  it("모든 회차를 셌다", () => {
    const draws = realData as PensionDraw[];
    expect(groupFrequency(draws).reduce((sum, g) => sum + g.count, 0)).toBe(draws.length);
  });
});
