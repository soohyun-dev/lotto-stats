import {
  consecutiveDistribution, frequency, lowHighDistribution, oddEvenDistribution, pairs, recent, sumDistribution,
  type Bucket, type NumberCount, type PairCount,
} from "./stats";
import type { Draw } from "./types";

export const STAT_PERIODS = [
  { key: "all", label: "전체", window: undefined },
  { key: "100", label: "최근 100회", window: 100 },
  { key: "50", label: "최근 50회", window: 50 },
  { key: "10", label: "최근 10회", window: 10 },
] as const;

export type StatPeriodKey = (typeof STAT_PERIODS)[number]["key"];

const TOP_PAIRS = 10;

/** 한 기간의 통계 묶음. 빌드 시 계산해 클라이언트로 넘긴다(직렬화 가능한 값만). */
export interface PeriodStats {
  key: StatPeriodKey;
  label: string;
  fromRound: number;
  toRound: number;
  /** 번호 오름차순 1~45 */
  countsByNumber: NumberCount[];
  /** 출현 횟수 순위 */
  ranking: NumberCount[];
  topPairs: PairCount[];
  oddEven: Bucket[];
  lowHigh: Bucket[];
  sumRanges: Bucket[];
  consecutive: Bucket[];
}

export function buildPeriodStats(draws: Draw[]): PeriodStats[] {
  return STAT_PERIODS.map(({ key, label, window }) => {
    const range = recent(draws, window);
    const ranking = frequency(range);
    return {
      key,
      label,
      fromRound: range[0].round,
      toRound: range[range.length - 1].round,
      countsByNumber: [...ranking].sort((a, b) => a.number - b.number),
      ranking,
      topPairs: pairs(range, TOP_PAIRS),
      oddEven: oddEvenDistribution(range),
      lowHigh: lowHighDistribution(range),
      sumRanges: sumDistribution(range),
      consecutive: consecutiveDistribution(range),
    };
  });
}
