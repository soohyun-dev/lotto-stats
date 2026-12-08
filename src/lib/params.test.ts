import { describe, expect, it } from "vitest";
import { parseRouteInt } from "./params";

describe("parseRouteInt", () => {
  it("정규 정수만", () => {
    expect(parseRouteInt("1253")).toBe(1253);
    for (const bad of ["0", "007", "1.5", "abc", "", "-1"]) expect(parseRouteInt(bad)).toBeNull();
  });
});
