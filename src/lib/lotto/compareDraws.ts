import { daysBetween } from "@/lib/date";
import { parseRouteInt } from "@/lib/params";
import { drawProfile, type DrawProfile } from "./drawProfile";
import type { Draw } from "./types";

export interface DrawComparison {
  /** 두 회차 당첨번호(보너스 제외)에 함께 나온 번호 */
  shared: number[];
  /** 한 회차의 보너스가 다른 회차 당첨번호에 나온 경우 그 번호 */
  bonusCrossed: number[];
  /** 두 회차 사이 회차 수 */
  roundGap: number;
  /** 두 추첨일 사이 일수 */
  dayGap: number;
  profiles: [DrawProfile, DrawProfile];
}

export function compareDraws(a: Draw, b: Draw): DrawComparison {
  const shared = a.numbers.filter((n) => b.numbers.includes(n));
  const bonusCrossed = [
    ...(b.numbers.includes(a.bonus) ? [a.bonus] : []),
    ...(a.numbers.includes(b.bonus) ? [b.bonus] : []),
  ];
  return {
    shared,
    bonusCrossed: [...new Set(bonusCrossed)].sort((x, y) => x - y),
    roundGap: Math.abs(a.round - b.round),
    dayGap: Math.abs(daysBetween(a.date, b.date)),
    profiles: [drawProfile(a), drawProfile(b)],
  };
}

export interface CompareRounds {
  a: number;
  b: number;
}

/**
 * 주소의 ?a=&b= 를 읽는다. 없거나 범위를 벗어난 값은 기본값(최신 회차, 그 직전 회차)으로 바꾼다.
 * 기본값의 b 는 a 와 겹치지 않게 고른다.
 */
export function parseCompareRounds(a: string | null, b: string | null, latestRound: number): CompareRounds {
  const toRound = (value: string | null) => {
    const round = value === null ? null : parseRouteInt(value);
    return round !== null && round <= latestRound ? round : null;
  };
  const first = toRound(a) ?? latestRound;
  const fallbackSecond = first === latestRound ? Math.max(1, latestRound - 1) : latestRound;
  return { a: first, b: toRound(b) ?? fallbackSecond };
}
