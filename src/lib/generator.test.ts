import { describe, expect, it } from "vitest";
import { ANY_CONDITIONS, generateCombos, satisfies } from "./generator";
import { isValidTicket } from "./lotto/simulator";
import { longestRun, oddCount, sumOf } from "./lotto/stats";
import { seededRandom } from "./seededRandom";

const HOT = [34, 13, 27, 18, 12, 45, 33, 38, 40, 14];
const rng = () => seededRandom("generator-test");

describe("satisfies", () => {
  const combo = [1, 2, 10, 20, 33, 40]; // 홀2, 합106, 빈출 33·40 → 2개, 1-2 연속
  it("각 조건", () => {
    expect(satisfies(combo, { ...ANY_CONDITIONS, oddCount: 2 }, HOT)).toBe(true);
    expect(satisfies(combo, { ...ANY_CONDITIONS, oddCount: 3 }, HOT)).toBe(false);
    expect(satisfies(combo, { ...ANY_CONDITIONS, sumRange: { min: 101, max: 120 } }, HOT)).toBe(true);
    expect(satisfies(combo, { ...ANY_CONDITIONS, sumRange: { min: 121, max: 140 } }, HOT)).toBe(false);
    expect(satisfies(combo, { ...ANY_CONDITIONS, hotCount: 2 }, HOT)).toBe(true);
    expect(satisfies(combo, { ...ANY_CONDITIONS, hotCount: 1 }, HOT)).toBe(false);
    expect(satisfies(combo, { ...ANY_CONDITIONS, consecutive: "some" }, HOT)).toBe(true);
    expect(satisfies(combo, { ...ANY_CONDITIONS, consecutive: "none" }, HOT)).toBe(false);
  });
});

describe("generateCombos", () => {
  it("조건 없음 → 서로 다른 유효한 조합 5개", () => {
    const { combos, incomplete } = generateCombos(ANY_CONDITIONS, HOT, { random: rng() });
    expect(incomplete).toBe(false);
    expect(combos).toHaveLength(5);
    expect(new Set(combos.map((c) => c.join())).size).toBe(5);
    combos.forEach((c) => expect(isValidTicket(c)).toBe(true));
  });
  it("여러 조건을 모두 만족", () => {
    const conditions = { oddCount: 3, sumRange: { min: 121, max: 140 }, hotCount: 2, consecutive: "none" } as const;
    const { combos } = generateCombos(conditions, HOT, { random: rng(), count: 10 });
    expect(combos).toHaveLength(10);
    for (const c of combos) {
      expect(oddCount(c)).toBe(3);
      expect(sumOf(c)).toBeGreaterThanOrEqual(121);
      expect(sumOf(c)).toBeLessThanOrEqual(140);
      expect(c.filter((n) => HOT.includes(n))).toHaveLength(2);
      expect(longestRun(c)).toBe(1);
    }
  });
  it("빈출 6개처럼 좁은 조건도 만든다", () => {
    const { combos } = generateCombos({ ...ANY_CONDITIONS, hotCount: 6 }, HOT, { random: rng() });
    combos.forEach((c) => expect(c.every((n) => HOT.includes(n))).toBe(true));
    expect(combos).toHaveLength(5);
  });
  it("불가능한 조건이면 incomplete", () => {
    // 홀수 0개(모두 짝수)인데 합계 80 이하: 2+4+6+8+10+12=42 라 가능 → 대신 합계 21~30 은 불가능
    const r = generateCombos({ ...ANY_CONDITIONS, oddCount: 0, sumRange: { min: 21, max: 30 } }, HOT, { random: rng(), maxAttempts: 2000 });
    expect(r).toEqual({ combos: [], incomplete: true });
  });
});
