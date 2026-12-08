import { describe, expect, it } from "vitest";
import { appendDraws, assertFresh, isPrizeDataReady, normalizeRaw, validateDataset, validateDraw, ValidationError } from "./validate";
import type { Draw, RawDraw } from "./types";

// 실제 1회 응답(동행복권)에서 사용 필드만 옮김
const raw1: RawDraw = {
  ltEpsd: 1, ltRflYmd: "20021207",
  tm1WnNo: 10, tm2WnNo: 23, tm3WnNo: 29, tm4WnNo: 33, tm5WnNo: 37, tm6WnNo: 40, bnsWnNo: 16,
  rnk1WnNope: 0, rnk2WnNope: 1, rnk3WnNope: 28, rnk4WnNope: 2537, rnk5WnNope: 40155,
  rnk1WnAmt: 0, rnk2WnAmt: 143934100, rnk3WnAmt: 5140500, rnk4WnAmt: 113400, rnk5WnAmt: 10000,
  wholEpsdSumNtslAmt: 3681782000,
};

const draw = (round: number, date: string, numbers = [1, 2, 3, 4, 5, 6], bonus = 7): Draw => ({
  round, date, numbers: numbers as Draw["numbers"], bonus,
  winners: [1, 2, 3, 4, 5], prizes: [5, 4, 3, 2, 1], totalSales: 100,
});

describe("normalizeRaw", () => {
  it("실제 1회 응답을 Draw 로 바꾼다", () => {
    expect(normalizeRaw(raw1)).toEqual({
      round: 1, date: "2002-12-07", numbers: [10, 23, 29, 33, 37, 40], bonus: 16,
      winners: [0, 1, 28, 2537, 40155], prizes: [0, 143934100, 5140500, 113400, 10000],
      totalSales: 3681782000,
    });
  });
  it("번호를 오름차순으로 정렬한다", () => {
    expect(normalizeRaw({ ...raw1, tm1WnNo: 40, tm6WnNo: 10 }).numbers).toEqual([10, 23, 29, 33, 37, 40]);
  });
  it("날짜 형식이 이상하면 실패", () => {
    expect(() => normalizeRaw({ ...raw1, ltRflYmd: "2002-12-07" })).toThrow(ValidationError);
    expect(() => normalizeRaw({ ...raw1, ltRflYmd: "20021232" })).toThrow(ValidationError);
  });
  it("당첨금이 숫자가 아니면 실패", () => {
    expect(() => normalizeRaw({ ...raw1, rnk2WnAmt: null as unknown as number })).toThrow(ValidationError);
  });
});

describe("validateDraw", () => {
  it("정상 회차는 통과", () => expect(() => validateDraw(draw(1, "2002-12-07"))).not.toThrow());
  it("범위 밖 번호", () => {
    expect(() => validateDraw(draw(1, "x", [0, 2, 3, 4, 5, 6]))).toThrow(/범위/);
    expect(() => validateDraw(draw(1, "x", [1, 2, 3, 4, 5, 46]))).toThrow(/범위/);
  });
  it("소수 번호", () => expect(() => validateDraw(draw(1, "x", [1.5, 2, 3, 4, 5, 6]))).toThrow(/범위/));
  it("중복 번호", () => expect(() => validateDraw(draw(1, "x", [1, 1, 3, 4, 5, 6]))).toThrow(/중복/));
  it("개수가 6이 아님", () => expect(() => validateDraw(draw(1, "x", [1, 2, 3, 4, 5]))).toThrow(/6개/));
  it("보너스가 당첨번호와 겹침", () => expect(() => validateDraw(draw(1, "x", undefined, 6))).toThrow(/겹침/));
  it("보너스 범위 밖", () => expect(() => validateDraw(draw(1, "x", undefined, 46))).toThrow(/보너스/));
});

describe("validateDataset", () => {
  it("1회부터 연속이면 통과", () => {
    expect(() => validateDataset([draw(1, "2002-12-07"), draw(2, "2002-12-14")])).not.toThrow();
  });
  it("빈 데이터는 실패", () => expect(() => validateDataset([])).toThrow());
  it("중간 회차가 빠지면 실패", () => {
    expect(() => validateDataset([draw(1, "2002-12-07"), draw(3, "2002-12-21")])).toThrow(/연속/);
  });
  it("날짜가 거꾸로면 실패", () => {
    expect(() => validateDataset([draw(1, "2002-12-07"), draw(2, "2002-12-01")])).toThrow(/추첨일/);
  });
});

describe("appendDraws", () => {
  const base = [draw(1, "2002-12-07"), draw(2, "2002-12-14")];
  it("마지막+1 회차를 붙인다", () => {
    expect(appendDraws(base, [draw(3, "2002-12-21")]).map((d) => d.round)).toEqual([1, 2, 3]);
  });
  it("여러 회차를 순서와 무관하게 붙인다", () => {
    const out = appendDraws(base, [draw(4, "2002-12-28"), draw(3, "2002-12-21")]);
    expect(out.map((d) => d.round)).toEqual([1, 2, 3, 4]);
  });
  it("회차를 건너뛰면 실패", () => expect(() => appendDraws(base, [draw(4, "2002-12-28")])).toThrow(/3회여야/));
  it("이미 있는 회차면 실패", () => expect(() => appendDraws(base, [draw(2, "2002-12-14")])).toThrow());
  it("원본 배열을 바꾸지 않는다", () => {
    appendDraws(base, [draw(3, "2002-12-21")]);
    expect(base).toHaveLength(2);
  });
});

describe("isPrizeDataReady", () => {
  it("5등 당첨자·당첨금·판매금액이 있으면 집계 완료", () => expect(isPrizeDataReady(draw(1, "2002-12-07"))).toBe(true));
  it("집계 전(0)이면 false", () => {
    expect(isPrizeDataReady({ ...draw(1, "x"), winners: [0, 0, 0, 0, 0] })).toBe(false);
    expect(isPrizeDataReady({ ...draw(1, "x"), totalSales: 0 })).toBe(false);
  });
});

describe("assertFresh", () => {
  it("7일 이내면 통과, 8일이면 실패", () => {
    expect(() => assertFresh("2026-12-05", "2026-12-12")).not.toThrow();
    expect(() => assertFresh("2026-12-05", "2026-12-13")).toThrow(/멈춰/);
  });
});
