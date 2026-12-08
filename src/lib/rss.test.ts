import { describe, expect, it } from "vitest";
import { buildRss } from "./rss";
import type { Draw } from "./lotto/types";

const draw = (round: number, date: string): Draw => ({
  round, date, numbers: [1, 2, 3, 4, 5, 6], bonus: 7, winners: [2, 1, 1, 1, 1], prizes: [2_000_000_000, 1, 1, 1, 1], totalSales: 1,
});

describe("buildRss", () => {
  const xml = buildRss({ title: "A&B <사이트>", link: "https://x.dev", description: "설명" }, [draw(1, "2002-12-07"), draw(2, "2002-12-14")]);
  it("특수문자를 이스케이프", () => expect(xml).toContain("<title>A&amp;B &lt;사이트&gt;</title>"));
  it("최신 회차가 먼저", () => expect(xml.indexOf("/round/2")).toBeLessThan(xml.indexOf("/round/1")));
  it("추첨 시각(KST 20:35)을 pubDate 로", () => expect(xml).toContain("<pubDate>Sat, 14 Dec 2002 11:35:00 GMT</pubDate>"));
  it("1등 정보 요약", () => expect(xml).toContain("1등 2명, 각 20억원"));
});
