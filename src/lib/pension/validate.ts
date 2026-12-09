import type { PensionDraw, PensionWinners, RawPensionDraw, RawPensionRank } from "./types";

export class PensionDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PensionDataError";
  }
}

const SIX_DIGITS = /^\d{6}$/;

export function normalizePensionDraw(raw: RawPensionDraw): Omit<PensionDraw, "winners"> {
  const ymd = String(raw.psltRflYmd);
  if (!/^\d{8}$/.test(ymd)) throw new PensionDataError(`${raw.psltEpsd}회 추첨일 형식 오류: ${ymd}`);
  return {
    round: Number(raw.psltEpsd),
    date: `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6, 8)}`,
    group: Number(raw.wnBndNo),
    number: String(raw.wnRnkVl).trim(),
    bonus: String(raw.bnsRnkVl).trim(),
  };
}

/** 등수 응답 → [1~7등, 보너스] 매수. 8개 등수가 모두 있어야 한다 */
export function normalizePensionWinners(round: number, ranks: RawPensionRank[]): PensionWinners {
  const winners = new Array<number>(8).fill(-1);
  for (const r of ranks) {
    if (r.ltEpsd !== round) throw new PensionDataError(`${round}회 요청에 ${r.ltEpsd}회 응답`);
    if (!Number.isInteger(r.wnRnk) || r.wnRnk < 1 || r.wnRnk > 8) throw new PensionDataError(`${round}회 등수 값 오류: ${r.wnRnk}`);
    if (!Number.isInteger(r.wnTotalCnt) || r.wnTotalCnt < 0) throw new PensionDataError(`${round}회 당첨 매수 오류`);
    winners[r.wnRnk - 1] = r.wnTotalCnt;
  }
  if (winners.includes(-1)) throw new PensionDataError(`${round}회 등수 정보가 빠짐`);
  return winners as PensionWinners;
}

/** 회차가 1회부터 빈틈없이 오름차순이고, 조·번호·날짜 형식이 맞는지 */
export function validatePensionDataset(draws: PensionDraw[]): void {
  draws.forEach((d, i) => {
    if (d.round !== i + 1) throw new PensionDataError(`회차가 이어지지 않음: ${i + 1}회 자리에 ${d.round}회`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) throw new PensionDataError(`${d.round}회 날짜 형식 오류`);
    if (i > 0 && d.date <= draws[i - 1].date) throw new PensionDataError(`${d.round}회 날짜가 앞 회차보다 빠름`);
    if (!Number.isInteger(d.group) || d.group < 1 || d.group > 5) throw new PensionDataError(`${d.round}회 조 오류: ${d.group}`);
    if (!SIX_DIGITS.test(d.number) || !SIX_DIGITS.test(d.bonus)) throw new PensionDataError(`${d.round}회 번호 형식 오류`);
    if (d.winners !== null && (d.winners.length !== 8 || d.winners.some((n) => !Number.isInteger(n) || n < 0))) {
      throw new PensionDataError(`${d.round}회 당첨 매수 오류`);
    }
  });
}

/** 회차 목록 응답을 기존 데이터에 합친다. 이미 받은 당첨 매수는 유지한다 */
export function mergePensionDraws(existing: PensionDraw[], raws: RawPensionDraw[]): PensionDraw[] {
  const winnersByRound = new Map(existing.map((d) => [d.round, d.winners]));
  const merged = raws
    .map(normalizePensionDraw)
    .sort((a, b) => a.round - b.round)
    .map((d) => ({ ...d, winners: winnersByRound.get(d.round) ?? null }));
  validatePensionDataset(merged);
  if (merged.length < existing.length) throw new PensionDataError(`회차 목록이 줄어듦: ${existing.length} → ${merged.length}`);
  return merged;
}
