import type { Draw } from "./types";

export const NUMBERS = Array.from({ length: 45 }, (_, i) => i + 1);

/** 최근 n회 (n 이 없거나 전체보다 크면 전체) */
export function recent(draws: Draw[], n?: number): Draw[] {
  if (!n || n >= draws.length) return draws;
  return draws.slice(draws.length - n);
}

export interface NumberCount {
  number: number;
  count: number;
}

/**
 * 번호별 출현 횟수. 횟수 내림차순, 같으면 번호 오름차순.
 * includeBonus 이면 보너스 번호도 센다(기본은 당첨번호 6개만).
 */
export function frequency(draws: Draw[], { includeBonus = false } = {}): NumberCount[] {
  const counts = new Array<number>(46).fill(0);
  for (const d of draws) {
    for (const n of d.numbers) counts[n]++;
    if (includeBonus) counts[d.bonus]++;
  }
  return NUMBERS.map((number) => ({ number, count: counts[number] })).sort(
    (a, b) => b.count - a.count || a.number - b.number,
  );
}

export interface NumberGap {
  number: number;
  /** 마지막으로 당첨번호에 나온 회차. 한 번도 없으면 null */
  lastRound: number | null;
  /** 마지막 출현 후 지난 회차 수 (마지막 회차에 나왔으면 0). 한 번도 없으면 전체 회차 수 */
  gap: number;
}

/** 오래 안 나온 번호. gap 내림차순, 같으면 번호 오름차순. 보너스는 세지 않는다. */
export function gaps(draws: Draw[]): NumberGap[] {
  const last = new Array<number | null>(46).fill(null);
  for (const d of draws) for (const n of d.numbers) last[n] = d.round;
  const latest = draws.length ? draws[draws.length - 1].round : 0;
  const first = draws.length ? draws[0].round : 1;
  return NUMBERS.map((number) => {
    const lastRound = last[number];
    return { number, lastRound, gap: lastRound === null ? latest - first + 1 : latest - lastRound };
  }).sort((a, b) => b.gap - a.gap || a.number - b.number);
}

export interface PairCount {
  pair: [number, number];
  count: number;
}

/** 같은 회차 당첨번호에 함께 나온 번호 쌍. 횟수 내림차순, 같으면 번호순. */
export function pairs(draws: Draw[], limit?: number): PairCount[] {
  const counts = new Map<number, number>();
  for (const d of draws) {
    const ns = d.numbers;
    for (let i = 0; i < 6; i++) {
      for (let j = i + 1; j < 6; j++) {
        const a = Math.min(ns[i], ns[j]);
        const b = Math.max(ns[i], ns[j]);
        const key = a * 100 + b;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
  }
  const out: PairCount[] = [...counts].map(([key, count]) => ({
    pair: [Math.floor(key / 100), key % 100],
    count,
  }));
  out.sort((x, y) => y.count - x.count || x.pair[0] - y.pair[0] || x.pair[1] - y.pair[1]);
  return limit === undefined ? out : out.slice(0, limit);
}

/** 특정 번호와 함께 자주 나온 번호. 횟수 내림차순, 같으면 번호순. 함께 나온 적 없는 번호는 뺀다. */
export function companions(draws: Draw[], target: number, limit?: number): NumberCount[] {
  const counts = new Array<number>(46).fill(0);
  for (const d of draws) {
    if (!d.numbers.includes(target)) continue;
    for (const n of d.numbers) if (n !== target) counts[n]++;
  }
  const out = NUMBERS.filter((n) => counts[n] > 0)
    .map((number) => ({ number, count: counts[number] }))
    .sort((a, b) => b.count - a.count || a.number - b.number);
  return limit === undefined ? out : out.slice(0, limit);
}

export interface Bucket {
  label: string;
  count: number;
  /** 0~1 */
  ratio: number;
}

function toBuckets(labels: string[], counts: number[], total: number): Bucket[] {
  return labels.map((label, i) => ({ label, count: counts[i], ratio: total ? counts[i] / total : 0 }));
}

export const oddCount = (ns: readonly number[]) => ns.filter((n) => n % 2 === 1).length;
/** 저번호: 1~22, 고번호: 23~45 */
export const LOW_MAX = 22;
export const lowCount = (ns: readonly number[]) => ns.filter((n) => n <= LOW_MAX).length;
export const sumOf = (ns: readonly number[]) => ns.reduce((a, b) => a + b, 0);

/** 가장 긴 연속번호 길이 (예: 3,4,5 → 3). 연속이 없으면 1. 입력은 정렬 안 돼 있어도 된다. */
export function longestRun(ns: readonly number[]): number {
  const s = [...ns].sort((a, b) => a - b);
  let best = 1;
  let cur = 1;
  for (let i = 1; i < s.length; i++) {
    cur = s[i] === s[i - 1] + 1 ? cur + 1 : 1;
    if (cur > best) best = cur;
  }
  return best;
}

/** 홀:짝 비율 분포. 라벨은 "홀6:짝0" ~ "홀0:짝6" */
export function oddEvenDistribution(draws: Draw[]): Bucket[] {
  const counts = new Array<number>(7).fill(0);
  for (const d of draws) counts[6 - oddCount(d.numbers)]++;
  const labels = [0, 1, 2, 3, 4, 5, 6].map((i) => `홀${6 - i}:짝${i}`);
  return toBuckets(labels, counts, draws.length);
}

/** 저(1~22):고(23~45) 비율 분포. 라벨은 "저6:고0" ~ "저0:고6" */
export function lowHighDistribution(draws: Draw[]): Bucket[] {
  const counts = new Array<number>(7).fill(0);
  for (const d of draws) counts[6 - lowCount(d.numbers)]++;
  const labels = [0, 1, 2, 3, 4, 5, 6].map((i) => `저${6 - i}:고${i}`);
  return toBuckets(labels, counts, draws.length);
}

/** 합계 구간. 가능한 합계는 21(1~6) ~ 255(40~45). 양 끝은 넓게 묶는다. */
export const SUM_RANGES: { min: number; max: number }[] = [
  { min: 21, max: 80 },
  { min: 81, max: 100 },
  { min: 101, max: 120 },
  { min: 121, max: 140 },
  { min: 141, max: 160 },
  { min: 161, max: 180 },
  { min: 181, max: 200 },
  { min: 201, max: 255 },
];

export const sumRangeLabel = (r: { min: number; max: number }) =>
  r.min === 21 ? `${r.max} 이하` : r.max === 255 ? `${r.min} 이상` : `${r.min}~${r.max}`;

export function sumDistribution(draws: Draw[]): Bucket[] {
  const counts = new Array<number>(SUM_RANGES.length).fill(0);
  for (const d of draws) {
    const s = sumOf(d.numbers);
    const i = SUM_RANGES.findIndex((r) => s >= r.min && s <= r.max);
    counts[i]++;
  }
  return toBuckets(SUM_RANGES.map(sumRangeLabel), counts, draws.length);
}

/** 연속번호 분포: 연속 없음 / 2연속 / 3연속 / 4연속 이상 (회차의 가장 긴 연속 기준) */
export function consecutiveDistribution(draws: Draw[]): Bucket[] {
  const counts = [0, 0, 0, 0];
  for (const d of draws) counts[Math.min(longestRun(d.numbers), 4) - 1]++;
  return toBuckets(["연속 없음", "2연속", "3연속", "4연속 이상"], counts, draws.length);
}

/** 연속번호가 하나라도 있는 회차 비율 (0~1) */
export function consecutiveRatio(draws: Draw[]): number {
  if (!draws.length) return 0;
  return draws.filter((d) => longestRun(d.numbers) >= 2).length / draws.length;
}

export interface NumberDetail {
  number: number;
  /** 당첨번호로 나온 횟수 */
  count: number;
  /** 보너스로 나온 횟수 */
  bonusCount: number;
  /** 출현 순위 (1 = 가장 많이). 같은 횟수는 같은 순위 */
  rank: number;
  lastRound: number | null;
  gap: number;
  /** 당첨번호로 나온 회차 목록 (오름차순) */
  rounds: number[];
  companions: NumberCount[];
}

export function numberDetail(draws: Draw[], number: number, companionLimit = 10): NumberDetail {
  const freq = frequency(draws);
  const count = freq.find((f) => f.number === number)?.count ?? 0;
  const rank = freq.filter((f) => f.count > count).length + 1;
  const g = gaps(draws).find((x) => x.number === number)!;
  return {
    number,
    count,
    bonusCount: draws.filter((d) => d.bonus === number).length,
    rank,
    lastRound: g.lastRound,
    gap: g.gap,
    rounds: draws.filter((d) => d.numbers.includes(number)).map((d) => d.round),
    companions: companions(draws, number, companionLimit),
  };
}
