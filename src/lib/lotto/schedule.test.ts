import { describe, expect, it } from "vitest";
import { dataFreshness, nextDrawAt, nextUpdateAt, splitRemaining } from "./schedule";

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

describe("자동 갱신·데이터 최신 여부", () => {
  // 2026-12-05(토) 추첨분까지 들어 있는 데이터
  const LATEST = "2026-12-05";
  it("다음 갱신은 토 22:00 KST", () => {
    expect(nextUpdateAt(new Date("2026-12-09T03:00:00Z")).toISOString()).toBe("2026-12-12T13:00:00.000Z");
    // 토 21:00 KST 면 같은 날 22:00
    expect(nextUpdateAt(new Date("2026-12-12T12:00:00Z")).toISOString()).toBe("2026-12-12T13:00:00.000Z");
  });
  it("주중에는 최신", () => expect(dataFreshness(LATEST, new Date("2026-12-09T03:00:00Z"))).toBe("fresh"));
  it("다음 토요일 추첨 뒤 반영 전에는 집계 중", () => {
    expect(dataFreshness(LATEST, new Date("2026-12-12T11:40:00Z"))).toBe("pending");
    expect(dataFreshness("2026-12-12", new Date("2026-12-12T11:40:00Z"))).toBe("fresh");
  });
});
