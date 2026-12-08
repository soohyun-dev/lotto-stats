import { describe, expect, it } from "vitest";
import { daysBetween, todayKst } from "./date";

describe("date", () => {
  it("todayKst: UTC 15시 이후는 한국 날짜로 다음 날", () => {
    expect(todayKst(new Date("2026-12-08T14:59:59Z"))).toBe("2026-12-08");
    expect(todayKst(new Date("2026-12-08T15:00:00Z"))).toBe("2026-12-09");
  });
  it("daysBetween", () => {
    expect(daysBetween("2026-12-05", "2026-12-12")).toBe(7);
    expect(daysBetween("2026-12-05", "2026-12-13")).toBe(8);
    expect(daysBetween("2026-12-05", "2026-12-05")).toBe(0);
  });
});
