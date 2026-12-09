/** 로또 6/45 추첨: 매주 토요일 20:35 (KST, UTC+9) */
const SATURDAY = 6;
const DRAW_HOUR_UTC = 11; // 20시 KST
const DRAW_MINUTE = 35;
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;
/** 자동 갱신은 추첨 85분 뒤(토 22:00 KST)에 돈다 (.github/workflows/update-lotto.yml) */
const UPDATE_DELAY_MS = 85 * 60 * 1000;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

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

/** now 직전에 있었던 추첨 시각 */
export const previousDrawAt = (now: Date) => new Date(nextDrawAt(now).getTime() - WEEK_MS);

/** now 이후 가장 가까운 자동 갱신 시각 (토 22:00 KST) */
export const nextUpdateAt = (now: Date) => new Date(nextDrawAt(new Date(now.getTime() - UPDATE_DELAY_MS)).getTime() + UPDATE_DELAY_MS);

export type DataFreshness = "fresh" | "pending";

/**
 * 가장 최근 추첨이 데이터에 들어 있으면 fresh, 추첨은 했지만 아직 반영 전이면 pending.
 * latestDrawDate 는 데이터의 마지막 회차 추첨일("YYYY-MM-DD", KST).
 */
export function dataFreshness(latestDrawDate: string, now: Date): DataFreshness {
  const lastDrawDate = new Date(previousDrawAt(now).getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
  return latestDrawDate >= lastDrawDate ? "fresh" : "pending";
}

const pad2 = (n: number) => String(n).padStart(2, "0");

/** 예: "3일 09:44:37" */
export function formatRemaining({ days, hours, minutes, seconds }: Remaining): string {
  return `${days}일 ${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}
