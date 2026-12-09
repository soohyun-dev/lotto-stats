const EOK = 100_000_000;
const MAN = 10_000;

const groupDigits = (n: number) => n.toLocaleString("ko-KR");

/** 1681434985 → "1,681,434,985원" */
export const formatWon = (won: number) => `${groupDigits(won)}원`;

/** 1681434985 → "16억 8,143만원", 50000 → "5만원", 5000 → "5,000원". 만원 미만은 버린다(1만원 이상일 때). */
export function formatWonShort(won: number): string {
  const sign = won < 0 ? "-" : "";
  const abs = Math.abs(won);
  if (abs < MAN) return `${sign}${groupDigits(abs)}원`;
  const eok = Math.floor(abs / EOK);
  const man = Math.floor((abs % EOK) / MAN);
  const parts = [eok ? `${groupDigits(eok)}억` : "", man ? `${groupDigits(man)}만` : ""].filter(Boolean);
  return `${sign}${parts.join(" ")}원`;
}

export const formatCount = (n: number) => groupDigits(n);

const ONE_DECIMAL = { minimumFractionDigits: 1, maximumFractionDigits: 1 } as const;

/** 0.1234 → "+12.3%", -1 → "-100.0%", 1341.12 → "+134,112.0%" */
export function formatSignedPercent(ratio: number): string {
  const pct = ratio * 100;
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toLocaleString("ko-KR", ONE_DECIMAL)}%`;
}

/** 0.332 → "33.2%" */
export const formatPercent = (ratio: number) => `${(ratio * 100).toFixed(1)}%`;

/** "2026-12-05" → "2026년 12월 5일" */
const KST_DATE_TIME = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "numeric",
  day: "numeric",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** 예: "12월 12일 (토) 22:00" (한국 시간) */
export function formatKstDateTime(date: Date): string {
  const part = (type: Intl.DateTimeFormatPartTypes) => KST_DATE_TIME.formatToParts(date).find((p) => p.type === type)?.value;
  return `${part("month")}월 ${part("day")}일 (${part("weekday")}) ${part("hour")}:${part("minute")}`;
}

export function formatDateKo(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}
