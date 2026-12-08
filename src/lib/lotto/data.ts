import rawDraws from "@data/lotto.json";
import type { Draw } from "./types";

/** 서버(빌드)에서만 쓴다. 클라이언트는 loadDrawsClient 로 따로 불러온다. */
export const draws = rawDraws as Draw[];

export const latestDraw = draws[draws.length - 1];

export function findDraw(round: number): Draw | undefined {
  return Number.isInteger(round) ? draws[round - 1] : undefined;
}
