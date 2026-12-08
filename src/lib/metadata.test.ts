import { describe, expect, it } from "vitest";
import { pageMetadata } from "./metadata";

describe("pageMetadata", () => {
  const m = pageMetadata({ title: "제목", description: "설명", path: "/round/1", type: "article" });
  it("canonical 과 og:url 이 같은 경로", () => {
    expect(m.alternates?.canonical).toBe("/round/1");
    expect(m.openGraph).toMatchObject({ url: "/round/1", type: "article", title: "제목", locale: "ko_KR" });
  });
  it("트위터 큰 이미지 카드", () => expect(m.twitter).toMatchObject({ card: "summary_large_image" }));
  it("noIndex 일 때만 robots", () => {
    expect(m.robots).toBeUndefined();
    expect(pageMetadata({ title: "a", description: "b", path: "/", noIndex: true }).robots).toEqual({ index: false, follow: true });
  });
});
