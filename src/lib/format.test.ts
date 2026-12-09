import { describe, expect, it } from "vitest";
import { formatDateKo, formatKstDateTime, formatPercent, formatSignedPercent, formatWon, formatWonShort } from "./format";

describe("format", () => {
  it("formatWon", () => expect(formatWon(1681434985)).toBe("1,681,434,985원"));
  it("formatWonShort", () => {
    expect(formatWonShort(1681434985)).toBe("16억 8,143만원");
    expect(formatWonShort(200000000000)).toBe("2,000억원");
    expect(formatWonShort(50000)).toBe("5만원");
    expect(formatWonShort(5000)).toBe("5,000원");
    expect(formatWonShort(0)).toBe("0원");
    expect(formatWonShort(-1253000)).toBe("-125만원");
  });
  it("percent", () => {
    expect(formatSignedPercent(-1)).toBe("-100.0%");
    expect(formatSignedPercent(0.1234)).toBe("+12.3%");
    expect(formatSignedPercent(0)).toBe("0.0%");
    expect(formatSignedPercent(1341.12)).toBe("+134,112.0%");
    expect(formatPercent(0.332)).toBe("33.2%");
  });
  it("formatDateKo", () => expect(formatDateKo("2026-12-05")).toBe("2026년 12월 5일"));
});

describe("formatKstDateTime", () => {
  it("한국 시간 요일·24시간제", () => {
    expect(formatKstDateTime(new Date("2026-12-12T13:00:00Z"))).toBe("12월 12일 (토) 22:00");
    expect(formatKstDateTime(new Date("2026-12-12T15:05:00Z"))).toBe("12월 13일 (일) 00:05");
  });
});
