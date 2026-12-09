import { describe, expect, it } from "vitest";
import { compareDraws, parseCompareRounds } from "./compareDraws";
import type { Draw } from "./types";

function draw(round: number, date: string, numbers: Draw["numbers"], bonus: number): Draw {
  return { round, date, numbers, bonus, winners: [1, 1, 1, 1, 1], prizes: [1, 1, 1, 1, 1], totalSales: 1 };
}

describe("compareDraws", () => {
  const a = draw(1253, "2026-12-05", [6, 12, 16, 20, 32, 41], 18);
  const b = draw(1250, "2026-11-14", [1, 12, 18, 20, 33, 41], 6);

  it("겹친 번호·보너스 교차·간격", () => {
    const result = compareDraws(a, b);
    expect(result.shared).toEqual([12, 20, 41]);
    expect(result.bonusCrossed).toEqual([6, 18]);
    expect(result.roundGap).toBe(3);
    expect(result.dayGap).toBe(21);
    expect(result.profiles[0].sum).toBe(127);
  });

  it("순서를 바꿔도 간격은 양수", () => {
    expect(compareDraws(b, a)).toMatchObject({ roundGap: 3, dayGap: 21 });
  });
});

describe("parseCompareRounds", () => {
  it("값이 없으면 최신 회차와 직전 회차", () => {
    expect(parseCompareRounds(null, null, 1253)).toEqual({ a: 1253, b: 1252 });
  });

  it("a 만 주면 b 는 최신 회차", () => {
    expect(parseCompareRounds("100", null, 1253)).toEqual({ a: 100, b: 1253 });
  });

  it("잘못되었거나 범위를 벗어난 값은 기본값", () => {
    expect(parseCompareRounds("0", "abc", 1253)).toEqual({ a: 1253, b: 1252 });
    expect(parseCompareRounds("9999", "007", 1253)).toEqual({ a: 1253, b: 1252 });
    expect(parseCompareRounds("5", "10", 1253)).toEqual({ a: 5, b: 10 });
  });
});
