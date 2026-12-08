import { describe, expect, it } from "vitest";
import realData from "../../../data/lotto.json";
import { decodeShare, encodeShare, isValidTicket, periodStartRound, rankOf, simulate, topPrizeHistory } from "./simulator";
import type { Draw } from "./types";

const real = realData as Draw[];
const PRIZES: Draw["prizes"] = [2_000_000_000, 50_000_000, 1_500_000, 50_000, 5_000];
const mk = (round: number, numbers: number[], bonus: number, winners: Draw["winners"] = [1, 1, 1, 1, 1]): Draw => ({
  round, date: `2020-01-${String(round).padStart(2, "0")}`, numbers: numbers as Draw["numbers"], bonus,
  winners, prizes: PRIZES, totalSales: 0,
});

// 번호 1~6 으로 샀을 때 등수가 손으로 정해지는 회차들
const D: Draw[] = [
  mk(1, [1, 2, 3, 4, 5, 6], 7), // 6개 → 1등
  mk(2, [1, 2, 3, 4, 5, 8], 6), // 5개 + 보너스 → 2등
  mk(3, [1, 2, 3, 4, 5, 9], 10), // 5개 → 3등
  mk(4, [1, 2, 3, 4, 10, 11], 6), // 4개 (보너스 무관) → 4등
  mk(5, [1, 2, 3, 10, 11, 12], 13), // 3개 → 5등
  mk(6, [1, 2, 10, 11, 12, 13], 3), // 2개 + 보너스 → 낙첨
  mk(7, [40, 41, 42, 43, 44, 45], 1), // 0개 → 낙첨
];
const T = [1, 2, 3, 4, 5, 6];

describe("rankOf", () => {
  it("등수 판정", () => expect(D.map((d) => rankOf(T, d))).toEqual([1, 2, 3, 4, 5, 0, 0]));
});

describe("simulate: 손 계산 데이터", () => {
  const r = simulate(D, [6, 5, 4, 3, 2, 1]);
  it("구매액·등수·당첨금·수익률", () => {
    expect(r.ticket).toEqual(T);
    expect(r.games).toBe(7);
    expect(r.spent).toBe(7_000);
    expect(r.rankCounts).toEqual([2, 1, 1, 1, 1, 1]);
    expect(r.totalPrize).toBe(2_000_000_000 + 50_000_000 + 1_500_000 + 50_000 + 5_000);
    expect(r.returnRate).toBeCloseTo((2_051_555_000 - 7_000) / 7_000);
    expect(r.matchHistogram).toEqual([1, 0, 1, 1, 1, 2, 1]);
  });
  it("당첨 회차는 최근 순", () => {
    expect(r.wins.map((w) => [w.round, w.rank, w.prize])).toEqual([
      [5, 5, 5_000], [4, 4, 50_000], [3, 3, 1_500_000], [2, 2, 50_000_000], [1, 1, 2_000_000_000],
    ]);
  });
  it("아깝게 놓친 회차: 1등 회차 제외, 맞춘 개수 → 보너스 → 최근 순", () => {
    expect(r.closest.map((m) => m.round)).toEqual([2, 3, 4, 5, 6]);
    expect(r.closest[0]).toMatchObject({ matched: 5, bonusMatched: true, rank: 2 });
  });
  it("기간 제한", () => {
    const p = simulate(D, T, { fromRound: 6 });
    expect(p).toMatchObject({ games: 2, spent: 2_000, totalPrize: 0, returnRate: -1, fromRound: 6, toRound: 7 });
    expect(p.wins).toEqual([]);
  });
});

describe("simulate: 아무것도 안 맞는 번호", () => {
  it("전부 낙첨이면 수익률 -100%", () => {
    const r = simulate(D, [20, 21, 22, 23, 24, 25]);
    expect(r).toMatchObject({ spent: 7_000, totalPrize: 0, returnRate: -1, wins: [], unknownPrizeWins: 0 });
    expect(r.rankCounts).toEqual([7, 0, 0, 0, 0, 0]);
    expect(r.matchHistogram[0]).toBe(7);
  });
});

describe("simulate: 당첨자가 없던 등수", () => {
  it("당첨금을 알 수 없으면 prize null, 합계에서 제외", () => {
    const r = simulate([mk(1, T, 7, [0, 1, 1, 1, 1]), mk(2, [1, 2, 3, 10, 11, 12], 7)], T);
    expect(r.wins).toEqual([
      { round: 2, date: "2020-01-02", rank: 5, prize: 5_000 },
      { round: 1, date: "2020-01-01", rank: 1, prize: null },
    ]);
    expect(r.unknownPrizeWins).toBe(1);
    expect(r.totalPrize).toBe(5_000);
  });
});

describe("simulate: 실제 데이터", () => {
  it("1253회 1등 번호 → 1253회 1등, 실제 1인당 당첨금 1,681,434,985원", () => {
    const r = simulate(real, [6, 12, 16, 20, 32, 41]);
    expect(r.wins[0]).toEqual({ round: 1253, date: "2026-12-05", rank: 1, prize: 1_681_434_985 });
    expect(r.games).toBe(1253);
    expect(r.spent).toBe(1_253_000);
  });
  it("1253회만: 구매 1,000원, 수익률 계산", () => {
    const r = simulate(real, [6, 12, 16, 20, 32, 41], { fromRound: 1253 });
    expect(r).toMatchObject({ games: 1, spent: 1_000, totalPrize: 1_681_434_985 });
    expect(r.returnRate).toBeCloseTo(1_681_433.985);
  });
  it("1253회 번호 중 41 대신 보너스 18 → 1253회 2등 50,380,075원", () => {
    const r = simulate(real, [6, 12, 16, 20, 32, 18], { fromRound: 1253 });
    expect(r.wins).toEqual([{ round: 1253, date: "2026-12-05", rank: 2, prize: 50_380_075 }]);
  });
  it("1회 1등 번호 → 1회는 1등 당첨자가 없어 당첨금 알 수 없음", () => {
    const r = simulate(real, [10, 23, 29, 33, 37, 40], { toRound: 1 });
    expect(r.wins).toEqual([{ round: 1, date: "2002-12-07", rank: 1, prize: null }]);
    expect(r.unknownPrizeWins).toBe(1);
  });
  it("잘못된 번호는 예외", () => {
    expect(() => simulate(real, [1, 2, 3, 4, 5, 5])).toThrow();
    expect(() => simulate(real, [1, 2, 3, 4, 5, 46])).toThrow();
  });
});

describe("periodStartRound", () => {
  it("전체는 1회", () => expect(periodStartRound(real, { kind: "all" })).toBe(1));
  it("최근 10년: 마지막 추첨일(2026-12-05) 기준 2016-12-05 이후 첫 회차 732회", () => {
    expect(periodStartRound(real, { kind: "years", years: 10 })).toBe(732);
  });
  it("태어난 해부터: 2017년 첫 회차 736회, 2003년 → 5회, 1990년 → 1회", () => {
    expect(periodStartRound(real, { kind: "since", year: 2017 })).toBe(736);
    expect(periodStartRound(real, { kind: "since", year: 2003 })).toBe(5);
    expect(periodStartRound(real, { kind: "since", year: 1990 })).toBe(1);
  });
  it("미래 연도면 마지막 회차 다음 → 0게임", () => {
    const from = periodStartRound(real, { kind: "since", year: 2030 });
    expect(simulate(real, T, { fromRound: from }).games).toBe(0);
  });
});

describe("공유 코드", () => {
  it("인코딩 (번호 정렬)", () => {
    expect(encodeShare([6, 5, 4, 3, 2, 1], { kind: "all" })).toBe("1-2-3-4-5-6");
    expect(encodeShare(T, { kind: "years", years: 10 })).toBe("1-2-3-4-5-6_10y");
    expect(encodeShare(T, { kind: "since", year: 1990 })).toBe("1-2-3-4-5-6_b1990");
  });
  it("디코딩 왕복", () => {
    for (const p of [{ kind: "all" }, { kind: "years", years: 10 }, { kind: "since", year: 1990 }] as const) {
      expect(decodeShare(encodeShare([45, 1, 7, 13, 22, 38], p))).toEqual({ ticket: [1, 7, 13, 22, 38, 45], period: p });
    }
  });
  it("잘못된 코드는 null", () => {
    for (const c of ["", "1-2-3-4-5", "1-2-3-4-5-5", "1-2-3-4-5-46", "0-1-2-3-4-5", "1-2-3-4-5-6_x", "1-2-3-4-5-6_0y", "a-b-c-d-e-f"]) {
      expect(decodeShare(c)).toBeNull();
    }
  });
  it("isValidTicket", () => {
    expect(isValidTicket(T)).toBe(true);
    expect(isValidTicket([1, 2, 3, 4, 5, 6.5])).toBe(false);
  });
});

describe("topPrizeHistory", () => {
  it("1·2등만 최근 순으로", () => {
    expect(topPrizeHistory(simulate(D, T)).map((w) => [w.round, w.rank])).toEqual([[2, 2], [1, 1]]);
  });
  it("실제 데이터: 262회 번호는 262회 1등", () => {
    const history = topPrizeHistory(simulate(real, [9, 12, 24, 25, 29, 31]));
    expect(history.some((w) => w.round === 262 && w.rank === 1 && w.prize === 4_518_741_600)).toBe(true);
  });
});
