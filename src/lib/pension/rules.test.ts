import { describe, expect, it } from "vitest";
import { PENSION_PRIZES, matchingSuffix, pensionRankOf, prizeTotal } from "./rules";

const DRAW = { group: 2, number: "980317", bonus: "023986" };

describe("pensionRankOf", () => {
  it.each([
    [{ group: 2, number: "980317" }, 1],
    [{ group: 5, number: "980317" }, 2],
    [{ group: 1, number: "023986" }, "bonus"],
    [{ group: 1, number: "180317" }, 3],
    [{ group: 1, number: "110317" }, 4],
    [{ group: 1, number: "111317" }, 5],
    [{ group: 1, number: "111117" }, 6],
    [{ group: 1, number: "111111" }, null],
    [{ group: 1, number: "123457" }, 7],
  ])("%o → %s", (ticket, rank) => {
    expect(pensionRankOf(ticket, DRAW)).toBe(rank);
  });
});

describe("matchingSuffix", () => {
  it("끝에서부터 같은 자리 수", () => {
    expect(matchingSuffix("123456", "000456")).toBe(3);
    expect(matchingSuffix("123456", "123456")).toBe(6);
    expect(matchingSuffix("123456", "123450")).toBe(0);
  });
});

describe("PENSION_PRIZES", () => {
  it("1등은 20년간 16억 8천만원, 2등·보너스는 10년간 1억 2천만원", () => {
    expect(prizeTotal(PENSION_PRIZES[0])).toBe(1_680_000_000);
    expect(prizeTotal(PENSION_PRIZES[1])).toBe(120_000_000);
    expect(prizeTotal(PENSION_PRIZES[7])).toBe(120_000_000);
  });
});
