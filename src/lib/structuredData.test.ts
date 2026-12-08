import { describe, expect, it } from "vitest";
import { breadcrumbJsonLd } from "./structuredData";

describe("breadcrumbJsonLd", () => {
  it("홈을 맨 앞에 붙이고 순서를 매긴다", () => {
    const data = breadcrumbJsonLd([{ name: "회차", path: "/round/1" }]);
    expect(data.itemListElement.map((i) => [i.position, i.name])).toEqual([[1, "홈"], [2, "회차"]]);
    expect(data.itemListElement[1].item).toMatch(/\/round\/1$/);
  });
});
