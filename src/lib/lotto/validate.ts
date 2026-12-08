import { daysBetween } from "../date";
import type { Draw, RawDraw } from "./types";

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

const isInt = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v);
const isNonNegInt = (v: unknown): v is number => isInt(v) && v >= 0;

/** 동행복권 원본 응답 원소 → Draw. 형식이 이상하면 ValidationError. */
export function normalizeRaw(raw: RawDraw): Draw {
  const r = raw as unknown as Record<string, unknown>;
  const round = r.ltEpsd;
  if (!isInt(round) || round < 1) throw new ValidationError(`회차 값이 이상함: ${String(round)}`);

  const ymd = r.ltRflYmd;
  if (typeof ymd !== "string" || !/^\d{8}$/.test(ymd)) {
    throw new ValidationError(`${round}회: 추첨일 형식이 이상함: ${String(ymd)}`);
  }
  const date = `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6, 8)}`;
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date) {
    throw new ValidationError(`${round}회: 존재하지 않는 날짜: ${ymd}`);
  }

  const nums = [1, 2, 3, 4, 5, 6].map((i) => r[`tm${i}WnNo`]);
  const winners = [1, 2, 3, 4, 5].map((i) => r[`rnk${i}WnNope`]);
  const prizes = [1, 2, 3, 4, 5].map((i) => r[`rnk${i}WnAmt`]);
  if (!winners.every(isNonNegInt)) throw new ValidationError(`${round}회: 당첨자 수 값이 이상함`);
  if (!prizes.every(isNonNegInt)) throw new ValidationError(`${round}회: 당첨금 값이 이상함`);
  if (!isNonNegInt(r.wholEpsdSumNtslAmt)) throw new ValidationError(`${round}회: 판매금액 값이 이상함`);

  const draw: Draw = {
    round,
    date,
    numbers: [...(nums as number[])].sort((a, b) => a - b) as Draw["numbers"],
    bonus: r.bnsWnNo as number,
    winners: winners as Draw["winners"],
    prizes: prizes as Draw["prizes"],
    totalSales: r.wholEpsdSumNtslAmt,
  };
  validateDraw(draw);
  return draw;
}

/** 번호 6개가 1~45의 서로 다른 정수이고 보너스가 겹치지 않는지 확인 */
export function validateDraw(draw: Draw): void {
  const { round, numbers, bonus } = draw;
  if (!Array.isArray(numbers) || numbers.length !== 6) {
    throw new ValidationError(`${round}회: 당첨번호가 6개가 아님`);
  }
  for (const n of numbers) {
    if (!isInt(n) || n < 1 || n > 45) throw new ValidationError(`${round}회: 번호 범위 밖: ${String(n)}`);
  }
  if (new Set(numbers).size !== 6) throw new ValidationError(`${round}회: 중복된 당첨번호`);
  if (!isInt(bonus) || bonus < 1 || bonus > 45) {
    throw new ValidationError(`${round}회: 보너스 범위 밖: ${String(bonus)}`);
  }
  if (numbers.includes(bonus)) throw new ValidationError(`${round}회: 보너스가 당첨번호와 겹침`);
}

/**
 * 당첨금 집계가 끝났는지. 추첨 직후에는 당첨번호만 있고 당첨자 수·금액이 0일 수 있다.
 * 5등은 매 회차 수십만 명이 나오므로 0이면 집계 전으로 본다.
 */
export function isPrizeDataReady(draw: Draw): boolean {
  const FIFTH = 4;
  return draw.winners[FIFTH] > 0 && draw.prizes[FIFTH] > 0 && draw.totalSales > 0;
}

/** 마지막 회차 추첨일이 이보다 오래되면 갱신이 멈춘 것으로 본다 (매주 추첨) */
export const MAX_DATA_AGE_DAYS = 7;

export function assertFresh(lastDrawDate: string, today: string): void {
  const age = daysBetween(lastDrawDate, today);
  if (age > MAX_DATA_AGE_DAYS) {
    throw new ValidationError(`데이터가 ${age}일 전 추첨(${lastDrawDate})에서 멈춰 있음. 새 회차를 받지 못했다.`);
  }
}

/** 전체 데이터가 1회부터 빈틈없이 이어지고 각 회차가 유효한지 확인 */
export function validateDataset(draws: Draw[]): void {
  if (draws.length === 0) throw new ValidationError("데이터가 비어 있음");
  draws.forEach((draw, i) => {
    if (draw.round !== i + 1) {
      throw new ValidationError(`회차가 연속되지 않음: ${i + 1}회 자리에 ${draw.round}회`);
    }
    validateDraw(draw);
    if (i > 0 && draw.date <= draws[i - 1].date) {
      throw new ValidationError(`${draw.round}회: 추첨일이 이전 회차보다 빠름`);
    }
  });
}

/** 기존 데이터 뒤에 새 회차들을 붙인다. 첫 새 회차는 기존 마지막 +1 이어야 한다. */
export function appendDraws(existing: Draw[], incoming: Draw[]): Draw[] {
  const sorted = [...incoming].sort((a, b) => a.round - b.round);
  const last = existing.length ? existing[existing.length - 1].round : 0;
  let expected = last + 1;
  for (const draw of sorted) {
    if (draw.round !== expected) {
      throw new ValidationError(`새 회차가 ${expected}회여야 하는데 ${draw.round}회임`);
    }
    expected++;
  }
  const merged = [...existing, ...sorted];
  validateDataset(merged);
  return merged;
}
