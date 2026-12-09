import type { PensionDraw } from "./types";

export const PENSION_TICKET_PRICE = 1000;
export const PENSION_GROUPS = [1, 2, 3, 4, 5] as const;
export const PENSION_DIGITS = 6;

/** 1~7 = 등수, "bonus" = 보너스 */
export type PensionRank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | "bonus";

export interface PensionPrize {
  rank: PensionRank;
  label: string;
  rule: string;
  /** 한 번에 받는 금액(원). 연금식이면 null */
  lumpSum: number | null;
  /** 연금식: 매월 금액과 지급 기간(년) */
  monthly: { amount: number; years: number } | null;
}

/** 당첨 조건과 당첨금 (세금 떼기 전). 동행복권 연금복권720+ 안내 기준 */
export const PENSION_PRIZES: PensionPrize[] = [
  { rank: 1, label: "1등", rule: "조 + 6자리 모두 일치", lumpSum: null, monthly: { amount: 7_000_000, years: 20 } },
  { rank: 2, label: "2등", rule: "6자리 일치 (1등 조 외 다른 조)", lumpSum: null, monthly: { amount: 1_000_000, years: 10 } },
  { rank: 3, label: "3등", rule: "끝 5자리 일치", lumpSum: 1_000_000, monthly: null },
  { rank: 4, label: "4등", rule: "끝 4자리 일치", lumpSum: 100_000, monthly: null },
  { rank: 5, label: "5등", rule: "끝 3자리 일치", lumpSum: 50_000, monthly: null },
  { rank: 6, label: "6등", rule: "끝 2자리 일치", lumpSum: 5_000, monthly: null },
  { rank: 7, label: "7등", rule: "끝 1자리 일치", lumpSum: 1_000, monthly: null },
  { rank: "bonus", label: "보너스", rule: "보너스 6자리 일치 (조 상관없음)", lumpSum: null, monthly: { amount: 1_000_000, years: 10 } },
];

/** 당첨금 총액(연금식은 받는 기간 전체 합) */
export function prizeTotal(prize: PensionPrize): number {
  return prize.lumpSum ?? prize.monthly!.amount * 12 * prize.monthly!.years;
}

export function prizeOf(rank: PensionRank): PensionPrize {
  return PENSION_PRIZES.find((p) => p.rank === rank)!;
}

export interface PensionTicket {
  group: number;
  /** 6자리 */
  number: string;
}

export function isValidPensionTicket(ticket: PensionTicket): boolean {
  return (PENSION_GROUPS as readonly number[]).includes(ticket.group) && /^\d{6}$/.test(ticket.number);
}

/** 끝에서부터 같은 자리 수 */
export function matchingSuffix(a: string, b: string): number {
  let n = 0;
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n++;
  return n;
}

/**
 * 한 장의 등수. 한 장은 가장 높은 등수 하나만 받는다.
 * 1등(조+6자리) > 2등(6자리) > 보너스(보너스 6자리) > 3~7등(끝 5~1자리). 낙첨은 null
 */
export function pensionRankOf(ticket: PensionTicket, draw: Pick<PensionDraw, "group" | "number" | "bonus">): PensionRank | null {
  if (ticket.number === draw.number) return ticket.group === draw.group ? 1 : 2;
  if (ticket.number === draw.bonus) return "bonus";
  const suffix = matchingSuffix(ticket.number, draw.number);
  if (suffix === 0) return null;
  return (8 - suffix) as PensionRank; // 끝 5자리 → 3등 … 끝 1자리 → 7등
}
