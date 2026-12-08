import { describe, expect, it } from "vitest";
import realData from "@data/lotto.json";
import { buildPeriodStats } from "./periodStats";
import type { Draw } from "./types";

const draws = realData as Draw[];
const last = draws[draws.length - 1].round;

describe("buildPeriodStats", () => {
  const stats = buildPeriodStats(draws);
  it("기간별 범위", () => {
    expect(stats.map((s) => [s.key, s.fromRound, s.toRound])).toEqual([
      ["all", 1, last], ["100", last - 99, last], ["50", last - 49, last], ["10", last - 9, last],
    ]);
  });
  it("최근 10회 출현 합계는 60, 번호순 정렬", () => {
    const ten = stats[3];
    expect(ten.countsByNumber.reduce((a, b) => a + b.count, 0)).toBe(60);
    expect(ten.countsByNumber.map((c) => c.number)).toEqual(Array.from({ length: 45 }, (_, i) => i + 1));
    expect(ten.oddEven.reduce((a, b) => a + b.count, 0)).toBe(10);
  });
  it("JSON 으로 직렬화 가능", () => expect(JSON.parse(JSON.stringify(stats))).toEqual(stats));
});
