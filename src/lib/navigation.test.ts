import { describe, expect, it } from "vitest";
import { BOTTOM_TABS, activeNavHref, isActivePath } from "./navigation";

describe("isActivePath", () => {
  it("홈은 정확히 / 만", () => {
    expect(isActivePath("/", "/")).toBe(true);
    expect(isActivePath("/stats", "/")).toBe(false);
  });
  it("하위 경로 포함, 접두어만 같은 경로는 제외", () => {
    expect(isActivePath("/round/1253", "/round")).toBe(true);
    expect(isActivePath("/rounds", "/round")).toBe(false);
  });
});

describe("activeNavHref", () => {
  it("가장 구체적인 메뉴 하나만", () => {
    expect(activeNavHref("/pension/check")).toBe("/pension/check");
    expect(activeNavHref("/pension/12")).toBe("/pension");
    expect(activeNavHref("/round/1253")).toBe("/round");
    expect(activeNavHref("/about")).toBeNull();
  });
});

describe("BOTTOM_TABS", () => {
  it("모바일 하단 탭은 4개 (+ 전체 메뉴 버튼)", () => expect(BOTTOM_TABS).toHaveLength(4));
});
