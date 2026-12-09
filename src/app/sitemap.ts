import type { MetadataRoute } from "next";
import { DREAMS } from "@/data/dreams";
import { draws, latestDraw } from "@/lib/lotto/data";
import { NUMBERS } from "@/lib/lotto/stats";
import { SITE_URL } from "@/lib/site";
import { REGIONS } from "@/lib/stores/regions";
import { pensionDraws } from "@/lib/pension/data";

const STATIC_PATHS = ["/", "/round", "/my", "/compare", "/simulator", "/stats", "/ranking", "/store", "/pension", "/pension/check", "/pension/stats", "/check", "/dream", "/today", "/generator", "/tax", "/about", "/privacy"];

/** 데이터가 갱신되는 페이지는 최신 추첨일을 lastModified 로 쓴다 */
export default function sitemap(): MetadataRoute.Sitemap {
  const latest = new Date(`${latestDraw.date}T12:00:00Z`);
  const url = (path: string) => `${SITE_URL}${path}`;
  return [
    ...STATIC_PATHS.map((path) => ({ url: url(path), lastModified: latest, changeFrequency: "weekly" as const })),
    ...draws.map((d) => ({ url: url(`/round/${d.round}`), lastModified: new Date(`${d.date}T12:00:00Z`) })),
    ...NUMBERS.map((n) => ({ url: url(`/number/${n}`), lastModified: latest, changeFrequency: "weekly" as const })),
    ...pensionDraws.map((d) => ({ url: url(`/pension/${d.round}`), lastModified: new Date(`${d.date}T12:00:00Z`) })),
    ...REGIONS.map((r) => ({ url: url(`/store/${r.slug}`), lastModified: latest, changeFrequency: "weekly" as const })),
    ...DREAMS.map((d) => ({ url: url(`/dream/${d.slug}`) })),
  ];
}
