import { describe, expect, it } from "vitest";
import { nextDrawAt, splitRemaining } from "./schedule";

// KST 시각을 UTC Date 로
const kst = (iso: string) => new Date(`${iso}+09:00`);

describe("nextDrawAt", () => {
  it("화요일 → 그 주 토요일 20:35", () => {
    expect(nextDrawAt(kst("2026-12-08T20:00:00"))).toEqual(kst("2026-12-12T20:35:00"));
  });
  it("토요일 추첨 전 → 당일", () => {
    expect(nextDrawAt(kst("2026-12-12T20:34:59"))).toEqual(kst("2026-12-12T20:35:00"));
  });
  it("토요일 추첨 시각 정각·이후 → 다음 주", () => {
    expect(nextDrawAt(kst("2026-12-12T20:35:00"))).toEqual(kst("2026-12-19T20:35:00"));
    expect(nextDrawAt(kst("2026-12-12T23:00:00"))).toEqual(kst("2026-12-19T20:35:00"));
  });
  it("KST 일요일 새벽(UTC 로는 토요일) → 다음 토요일", () => {
    expect(nextDrawAt(kst("2026-12-13T01:00:00"))).toEqual(kst("2026-12-19T20:35:00"));
  });
});

describe("splitRemaining", () => {
  it("일·시·분·초로 나눈다", () => {
    expect(splitRemaining(((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000)).toEqual({ days: 2, hours: 3, minutes: 4, seconds: 5 });
  });
  it("음수는 0", () => expect(splitRemaining(-1)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 }));
});
