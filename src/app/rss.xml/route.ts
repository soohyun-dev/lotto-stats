import { draws } from "@/lib/lotto/data";
import { buildRss } from "@/lib/rss";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const FEED_SIZE = 20;

export function GET() {
  const xml = buildRss({ title: SITE_NAME, link: SITE_URL, description: SITE_DESCRIPTION }, draws.slice(-FEED_SIZE));
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
