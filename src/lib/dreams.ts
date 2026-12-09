import { DREAM_CATEGORIES, DREAMS, type Dream, type DreamCategoryKey } from "@/data/dreams";
import { pickRandomNumbers } from "./random";
import { seededRandom } from "./seededRandom";

const RELATED_LIMIT = 6;

export function findDream(slug: string): Dream | undefined {
  return DREAMS.find((d) => d.slug === slug);
}

/** 꿈 이름(slug)으로 정해지는 번호 6개. 같은 꿈은 언제나 같은 번호. */
export function dreamNumbers(dream: Dream): number[] {
  return pickRandomNumbers(6, seededRandom(`dream:${dream.slug}`));
}

export function categoryLabel(key: DreamCategoryKey): string {
  return DREAM_CATEGORIES.find((c) => c.key === key)?.label ?? key;
}

export function dreamsByCategory(): { key: DreamCategoryKey; label: string; dreams: Dream[] }[] {
  return DREAM_CATEGORIES.map((c) => ({ ...c, dreams: DREAMS.filter((d) => d.category === c.key) }));
}

/** 같은 분류의 다른 꿈 */
export function relatedDreams(dream: Dream, limit = RELATED_LIMIT): Dream[] {
  return DREAMS.filter((d) => d.category === dream.category && d.slug !== dream.slug).slice(0, limit);
}

/** 꿈 아이콘 경로 (Fluent Emoji, scripts/fetch-dream-icons.ts 로 받아 public 에 둠) */
export const dreamIconPath = (slug: string) => `/icons/dreams/${slug}.svg`;
export const categoryIconPath = (key: DreamCategoryKey) => `/icons/dream-categories/${key}.svg`;
