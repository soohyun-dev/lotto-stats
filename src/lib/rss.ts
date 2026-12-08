import { formatDateKo, formatWonShort } from "./format";
import type { Draw } from "./lotto/types";

export interface RssChannel {
  title: string;
  link: string;
  description: string;
}

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** 추첨일(KST 20:35)을 RFC 822 날짜로 */
const drawPubDate = (date: string) => new Date(`${date}T20:35:00+09:00`).toUTCString();

function drawItem(draw: Draw, siteUrl: string): string {
  const link = `${siteUrl}/round/${draw.round}`;
  const firstPrize = draw.winners[0] ? `1등 ${draw.winners[0]}명, 각 ${formatWonShort(draw.prizes[0])}` : "1등 당첨자 없음";
  const description = `${formatDateKo(draw.date)} 추첨. 당첨번호 ${draw.numbers.join(", ")}, 보너스 ${draw.bonus}. ${firstPrize}.`;
  return [
    "<item>",
    `<title>${escapeXml(`로또 ${draw.round}회 당첨번호`)}</title>`,
    `<link>${link}</link>`,
    `<guid isPermaLink="true">${link}</guid>`,
    `<pubDate>${drawPubDate(draw.date)}</pubDate>`,
    `<description>${escapeXml(description)}</description>`,
    "</item>",
  ].join("");
}

/** 최신 회차가 먼저 오는 RSS 2.0 문서 */
export function buildRss(channel: RssChannel, recentDraws: Draw[]): string {
  const items = [...recentDraws].sort((a, b) => b.round - a.round);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0"><channel>',
    `<title>${escapeXml(channel.title)}</title>`,
    `<link>${channel.link}</link>`,
    `<description>${escapeXml(channel.description)}</description>`,
    "<language>ko</language>",
    items.length ? `<lastBuildDate>${drawPubDate(items[0].date)}</lastBuildDate>` : "",
    ...items.map((d) => drawItem(d, channel.link)),
    "</channel></rss>",
  ].join("\n");
}
