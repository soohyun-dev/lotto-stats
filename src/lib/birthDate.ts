/** 생년월일 셀렉트(년·월·일)용 도우미 */
export const BIRTH_YEAR_MIN = 1920;
const MONTHS_IN_YEAR = 12;

export interface BirthDateParts {
  year: string;
  month: string;
  day: string;
}

export const EMPTY_BIRTH_DATE: BirthDateParts = { year: "", month: "", day: "" };

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** 최근 연도가 먼저 오는 출생 연도 목록 */
export const birthYears = (currentYear: number) => range(BIRTH_YEAR_MIN, currentYear).reverse();
export const birthMonths = () => range(1, MONTHS_IN_YEAR);
/** 연·월을 아직 고르지 않았으면 31일까지 보여 준다 */
export const birthDays = ({ year, month }: BirthDateParts) =>
  range(1, year && month ? daysInMonth(Number(year), Number(month)) : 31);

/** 연·월이 바뀌어 고른 일이 그 달에 없으면 일을 비운다 (2월 30일 방지) */
export function updateBirthDate(parts: BirthDateParts, change: Partial<BirthDateParts>): BirthDateParts {
  const next = { ...parts, ...change };
  return next.day && !birthDays(next).includes(Number(next.day)) ? { ...next, day: "" } : next;
}

/** 세 칸이 모두 골라졌으면 "YYYY-MM-DD", 아니면 null */
export function toIsoBirthDate({ year, month, day }: BirthDateParts): string | null {
  if (!year || !month || !day) return null;
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}
