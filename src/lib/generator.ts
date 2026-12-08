import { pickRandomNumbers, type RandomSource } from "./random";
import { longestRun, NUMBERS, oddCount, sumOf } from "./lotto/stats";

export type ConsecutiveRule = "any" | "none" | "some";

export interface GeneratorConditions {
  /** 홀수 개수 0~6. null 이면 상관없음 */
  oddCount: number | null;
  /** 합계 구간. null 이면 상관없음 */
  sumRange: { min: number; max: number } | null;
  /** 빈출 번호를 정확히 몇 개 넣을지 0~6. null 이면 상관없음 */
  hotCount: number | null;
  consecutive: ConsecutiveRule;
}

export const ANY_CONDITIONS: GeneratorConditions = { oddCount: null, sumRange: null, hotCount: null, consecutive: "any" };

const DEFAULT_COMBO_COUNT = 5;
const DEFAULT_MAX_ATTEMPTS = 50_000;
const TICKET_SIZE = 6;

export function satisfies(combo: readonly number[], c: GeneratorConditions, hotNumbers: readonly number[]): boolean {
  if (c.oddCount !== null && oddCount(combo) !== c.oddCount) return false;
  if (c.sumRange) {
    const sum = sumOf(combo);
    if (sum < c.sumRange.min || sum > c.sumRange.max) return false;
  }
  if (c.hotCount !== null && combo.filter((n) => hotNumbers.includes(n)).length !== c.hotCount) return false;
  if (c.consecutive === "none" && longestRun(combo) > 1) return false;
  if (c.consecutive === "some" && longestRun(combo) < 2) return false;
  return true;
}

/** 빈출 개수 조건이 있으면 빈출 풀과 나머지 풀에서 나눠 뽑아 조건을 먼저 맞춘다 */
function drawCandidate(c: GeneratorConditions, hotNumbers: readonly number[], random: RandomSource): number[] {
  if (c.hotCount === null) return pickRandomNumbers(TICKET_SIZE, random);
  const coldNumbers = NUMBERS.filter((n) => !hotNumbers.includes(n));
  return [
    ...pickRandomNumbers(c.hotCount, random, hotNumbers),
    ...pickRandomNumbers(TICKET_SIZE - c.hotCount, random, coldNumbers),
  ].sort((a, b) => a - b);
}

export interface GeneratorResult {
  combos: number[][];
  /** 시도 횟수 안에 원하는 개수를 다 못 만들었으면 true (조건이 너무 좁음) */
  incomplete: boolean;
}

export function generateCombos(
  conditions: GeneratorConditions,
  hotNumbers: readonly number[],
  { count = DEFAULT_COMBO_COUNT, random = Math.random as RandomSource, maxAttempts = DEFAULT_MAX_ATTEMPTS } = {},
): GeneratorResult {
  const found = new Map<string, number[]>();
  for (let attempt = 0; attempt < maxAttempts && found.size < count; attempt++) {
    const candidate = drawCandidate(conditions, hotNumbers, random);
    if (satisfies(candidate, conditions, hotNumbers)) found.set(candidate.join("-"), candidate);
  }
  return { combos: [...found.values()], incomplete: found.size < count };
}
