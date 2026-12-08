import { matchCount } from "./simulator";
import { longestRun, lowCount, oddCount, sumOf } from "./stats";
import type { Draw } from "./types";

export interface DrawProfile {
  oddCount: number;
  evenCount: number;
  lowCount: number;
  highCount: number;
  sum: number;
  /** 가장 긴 연속번호 길이 (1 = 연속 없음) */
  longestRun: number;
}

const TICKET_SIZE = 6;

/** 한 회차 당첨번호의 홀짝·저고·합계·연속 특징 */
export function drawProfile(draw: Draw): DrawProfile {
  const odd = oddCount(draw.numbers);
  const low = lowCount(draw.numbers);
  return {
    oddCount: odd,
    evenCount: TICKET_SIZE - odd,
    lowCount: low,
    highCount: TICKET_SIZE - low,
    sum: sumOf(draw.numbers),
    longestRun: longestRun(draw.numbers),
  };
}

export interface SimilarDraw {
  draw: Draw;
  shared: number[];
}

/** 당첨번호가 가장 많이 겹치는 다른 회차 (겹친 개수 → 최근 순). 3개 미만 겹침은 뺀다. */
export function similarDraws(draws: Draw[], target: Draw, limit = 3, minShared = 3): SimilarDraw[] {
  return draws
    .filter((d) => d.round !== target.round)
    .map((d) => ({ draw: d, count: matchCount(target.numbers, d.numbers) }))
    .filter((x) => x.count >= minShared)
    .sort((a, b) => b.count - a.count || b.draw.round - a.draw.round)
    .slice(0, limit)
    .map(({ draw }) => ({ draw, shared: target.numbers.filter((n) => draw.numbers.includes(n)) }));
}
