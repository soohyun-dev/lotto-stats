import { describe, expect, it } from "vitest";
import type { PensionDraw, RawPensionDraw } from "./types";
import { mergePensionDraws, normalizePensionWinners, validatePensionDataset } from "./validate";

const raw = (round: number, ymd: string, group = "1"): RawPensionDraw => ({
  psltEpsd: round,
  psltRflYmd: ymd,
  wnBndNo: group,
  wnRnkVl: "012345",
  bnsRnkVl: "678901",
});

describe("mergePensionDraws", () => {
  it("정렬·형식 변환, 이미 받은 당첨 매수 유지", () => {
    const existing: PensionDraw[] = [
      { round: 1, date: "2020-05-07", group: 1, number: "012345", bonus: "678901", winners: [1, 2, 3, 4, 5, 6, 7, 8] },
    ];
    const merged = mergePensionDraws(existing, [raw(2, "20200514", "3"), raw(1, "20200507")]);
    expect(merged.map((d) => [d.round, d.date, d.group])).toEqual([
      [1, "2020-05-07", 1],
      [2, "2020-05-14", 3],
    ]);
    expect(merged[0].winners).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(merged[1].winners).toBeNull();
  });

  it("빠진 회차·잘못된 조는 실패", () => {
    expect(() => mergePensionDraws([], [raw(1, "20200507"), raw(3, "20200521")])).toThrow("이어지지 않음");
    expect(() => mergePensionDraws([], [raw(1, "20200507", "6")])).toThrow("조 오류");
  });
});

describe("normalizePensionWinners", () => {
  it("1~7등, 보너스 순서로", () => {
    const ranks = [8, 7, 6, 5, 4, 3, 2, 1].map((wnRnk) => ({ ltEpsd: 344, wnRnk, wnTotalCnt: wnRnk * 10 }));
    expect(normalizePensionWinners(344, ranks)).toEqual([10, 20, 30, 40, 50, 60, 70, 80]);
  });

  it("빠진 등수는 실패", () => {
    expect(() => normalizePensionWinners(1, [{ ltEpsd: 1, wnRnk: 1, wnTotalCnt: 1 }])).toThrow("빠짐");
  });
});

describe("validatePensionDataset", () => {
  it("6자리가 아닌 번호는 실패", () => {
    expect(() =>
      validatePensionDataset([{ round: 1, date: "2020-05-07", group: 1, number: "12345", bonus: "678901", winners: null }]),
    ).toThrow("번호 형식");
  });
});
