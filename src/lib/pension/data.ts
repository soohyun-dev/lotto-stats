import rawPension from "@data/pension.json";
import type { PensionDraw } from "./types";

/** 서버(빌드)에서만 쓴다. 클라이언트는 loadPensionClient 로 따로 불러온다 */
export const pensionDraws = rawPension as PensionDraw[];

export const latestPension = pensionDraws[pensionDraws.length - 1];

export function findPension(round: number): PensionDraw | undefined {
  return Number.isInteger(round) ? pensionDraws[round - 1] : undefined;
}
