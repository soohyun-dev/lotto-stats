/** 로또 6/45 추첨: 매주 토요일 20:35 (KST, UTC+9) */
const SATURDAY = 6;
const DRAW_HOUR_UTC = 11; // 20시 KST
const DRAW_MINUTE = 35;
const DAY_MS = 24 * 60 * 60 * 1000;

/** now 이후(같은 시각 포함하지 않음) 가장 가까운 추첨 시각 */
export function nextDrawAt(now: Date): Date {
  const candidate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), DRAW_HOUR_UTC, DRAW_MINUTE),
  );
  const daysUntilSaturday = (SATURDAY - candidate.getUTCDay() + 7) % 7;
  candidate.setTime(candidate.getTime() + daysUntilSaturday * DAY_MS);
  if (candidate.getTime() <= now.getTime()) candidate.setTime(candidate.getTime() + 7 * DAY_MS);
  return candidate;
}

export interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function splitRemaining(ms: number): Remaining {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
