import { NUMBERS } from "./lotto/stats";

export type RandomSource = () => number;

/** 1~45 중 서로 다른 n개를 무작위로 골라 오름차순으로 돌려준다 */
export function pickRandomNumbers(count = 6, random: RandomSource = Math.random, pool: readonly number[] = NUMBERS): number[] {
  const remaining = [...pool];
  const picked: number[] = [];
  while (picked.length < count && remaining.length) {
    const index = Math.floor(random() * remaining.length);
    picked.push(remaining.splice(index, 1)[0]);
  }
  return picked.sort((a, b) => a - b);
}
