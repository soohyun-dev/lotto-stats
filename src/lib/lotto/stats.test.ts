import { describe, expect, it } from "vitest";
import realData from "../../../data/lotto.json";
import {
  companions, consecutiveDistribution, consecutiveRatio, frequency, gaps, longestRun, lowHighDistribution,
  numberDetail, oddEvenDistribution, pairs, recent, sumDistribution,
} from "./stats";
import type { Draw } from "./types";

const mk = (round: number, numbers: number[], bonus: number): Draw => ({
  round, date: `2020-01-0${round}`, numbers: numbers as Draw["numbers"], bonus,
  winners: [0, 0, 0, 0, 0], prizes: [0, 0, 0, 0, 0], totalSales: 0,
});

// 손으로 계산한 기대값을 쓰기 위한 작은 데이터
const D: Draw[] = [
  mk(1, [1, 2, 3, 10, 20, 30], 45), // 홀2 저5 합66 3연속
  mk(2, [1, 2, 10, 11, 12, 40], 3), // 홀2 저5 합76 3연속
  mk(3, [5, 15, 25, 35, 44, 45], 1), // 홀5 저2 합169 2연속
  mk(4, [1, 10, 22, 23, 33, 43], 2), // 홀4 저3 합132 2연속
];
const real = realData as Draw[];

describe("recent", () => {
  it("최근 n회", () => expect(recent(D, 2).map((d) => d.round)).toEqual([3, 4]));
  it("n 이 전체보다 크거나 없으면 전체", () => {
    expect(recent(D, 10)).toHaveLength(4);
    expect(recent(D)).toHaveLength(4);
  });
});

describe("frequency", () => {
  it("횟수 내림차순, 같으면 번호순", () => {
    const f = frequency(D);
    expect(f.slice(0, 4)).toEqual([
      { number: 1, count: 3 }, { number: 10, count: 3 }, { number: 2, count: 2 }, { number: 3, count: 1 },
    ]);
    expect(f).toHaveLength(45);
    expect(f.find((x) => x.number === 4)!.count).toBe(0);
  });
  it("보너스 포함 옵션", () => {
    const f = frequency(D, { includeBonus: true });
    expect(f[0]).toEqual({ number: 1, count: 4 });
    expect(f.find((x) => x.number === 45)!.count).toBe(2);
    expect(f.find((x) => x.number === 3)!.count).toBe(2);
  });
  it("실제 데이터: 합계는 회차 수 x 6", () => {
    expect(frequency(real).reduce((a, b) => a + b.count, 0)).toBe(real.length * 6);
  });
});

describe("gaps", () => {
  const g = gaps(D);
  const of = (n: number) => g.find((x) => x.number === n)!;
  it("마지막 회차에 나오면 0", () => expect(of(1)).toEqual({ number: 1, lastRound: 4, gap: 0 }));
  it("경과 회차 계산", () => {
    expect(of(2).gap).toBe(2);
    expect(of(3).gap).toBe(3);
    expect(of(45).gap).toBe(1); // 1회 보너스는 세지 않음, 3회 당첨번호
  });
  it("한 번도 안 나온 번호는 lastRound null, gap 은 전체 회차 수이고 맨 앞", () => {
    expect(of(4)).toEqual({ number: 4, lastRound: null, gap: 4 });
    expect(g[0].number).toBe(4);
  });
  it("실제 데이터: 1253회 번호는 gap 0", () => {
    const rg = gaps(real);
    for (const n of real[real.length - 1].numbers) expect(rg.find((x) => x.number === n)!.gap).toBe(0);
  });
});

describe("pairs", () => {
  it("함께 나온 횟수 순", () => {
    expect(pairs(D, 3)).toEqual([
      { pair: [1, 10], count: 3 }, { pair: [1, 2], count: 2 }, { pair: [2, 10], count: 2 },
    ]);
  });
  it("모든 쌍의 합은 회차 수 x 15", () => {
    expect(pairs(real).reduce((a, b) => a + b.count, 0)).toBe(real.length * 15);
  });
});

describe("companions", () => {
  it("특정 번호와 함께 나온 번호", () => {
    const c = companions(D, 1);
    expect(c.slice(0, 3)).toEqual([{ number: 10, count: 3 }, { number: 2, count: 2 }, { number: 3, count: 1 }]);
    expect(c.some((x) => x.number === 1)).toBe(false);
    expect(c.some((x) => x.number === 5)).toBe(false); // 함께 나온 적 없음
  });
});

describe("비율 분포", () => {
  const counts = (b: { count: number }[]) => b.map((x) => x.count);
  it("홀짝", () => {
    const b = oddEvenDistribution(D);
    expect(b.map((x) => x.label)[0]).toBe("홀6:짝0");
    expect(counts(b)).toEqual([0, 1, 1, 0, 2, 0, 0]); // 홀5 1, 홀4 1, 홀2 2
    expect(b[4].ratio).toBe(0.5);
  });
  it("저고 (저 1~22, 22 포함)", () => {
    expect(counts(lowHighDistribution(D))).toEqual([0, 2, 0, 1, 1, 0, 0]); // 저5 2, 저3 1, 저2 1
  });
  it("합계 구간", () => {
    const b = sumDistribution(D);
    expect(b.map((x) => x.label)).toEqual([
      "80 이하", "81~100", "101~120", "121~140", "141~160", "161~180", "181~200", "201 이상",
    ]);
    expect(counts(b)).toEqual([2, 0, 0, 1, 0, 1, 0, 0]);
  });
  it("실제 데이터: 각 분포 합계는 회차 수", () => {
    for (const f of [oddEvenDistribution, lowHighDistribution, sumDistribution, consecutiveDistribution]) {
      expect(f(real).reduce((a, b) => a + b.count, 0)).toBe(real.length);
    }
  });
});

describe("연속번호", () => {
  it("longestRun", () => {
    expect(longestRun([1, 3, 5, 7, 9, 11])).toBe(1);
    expect(longestRun([4, 5, 6, 7, 20, 30])).toBe(4);
    expect(longestRun([30, 2, 1, 20, 10, 3])).toBe(3); // 정렬 안 된 입력
  });
  it("분포와 비율", () => {
    expect(consecutiveDistribution(D).map((x) => x.count)).toEqual([0, 2, 2, 0]);
    expect(consecutiveRatio(D)).toBe(1);
    expect(consecutiveRatio([mk(1, [1, 3, 5, 7, 9, 11], 2), ...D.slice(0, 1)])).toBe(0.5);
    expect(consecutiveRatio([])).toBe(0);
  });
});

describe("numberDetail", () => {
  it("1번", () => {
    const d = numberDetail(D, 1, 2);
    expect(d).toMatchObject({ number: 1, count: 3, bonusCount: 1, rank: 1, lastRound: 4, gap: 0, rounds: [1, 2, 4] });
    expect(d.companions).toEqual([{ number: 10, count: 3 }, { number: 2, count: 2 }]);
  });
  it("공동 순위: 10번도 1위, 2번은 3위", () => {
    expect(numberDetail(D, 10).rank).toBe(1);
    expect(numberDetail(D, 2)).toMatchObject({ rank: 3, bonusCount: 1 });
  });
  it("한 번도 안 나온 번호", () => {
    expect(numberDetail(D, 4)).toMatchObject({ count: 0, rank: 20, lastRound: null, rounds: [], companions: [] });
  });
});
