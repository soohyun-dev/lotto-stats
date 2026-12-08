import { pickRandomNumbers } from "./random";
import { seededRandom } from "./seededRandom";

/** 띠: 양력 연도 기준의 간단 계산 (설 이전 출생은 실제 띠와 다를 수 있다) */
const CHINESE_ZODIAC = ["원숭이", "닭", "개", "돼지", "쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양"] as const;

export function chineseZodiac(year: number): string {
  return `${CHINESE_ZODIAC[((year % 12) + 12) % 12]}띠`;
}

/** 별자리 시작일 (월, 일). 이 날부터 다음 별자리 시작 전날까지. */
const WESTERN_ZODIAC: { name: string; month: number; day: number }[] = [
  { name: "염소자리", month: 1, day: 1 },
  { name: "물병자리", month: 1, day: 20 },
  { name: "물고기자리", month: 2, day: 19 },
  { name: "양자리", month: 3, day: 21 },
  { name: "황소자리", month: 4, day: 20 },
  { name: "쌍둥이자리", month: 5, day: 21 },
  { name: "게자리", month: 6, day: 22 },
  { name: "사자자리", month: 7, day: 23 },
  { name: "처녀자리", month: 8, day: 23 },
  { name: "천칭자리", month: 9, day: 23 },
  { name: "전갈자리", month: 10, day: 23 },
  { name: "사수자리", month: 11, day: 23 },
  { name: "염소자리", month: 12, day: 25 },
];

export function westernZodiac(month: number, day: number): string {
  const key = month * 100 + day;
  let sign = WESTERN_ZODIAC[0].name;
  for (const z of WESTERN_ZODIAC) if (key >= z.month * 100 + z.day) sign = z.name;
  return sign;
}

export const MBTI_TYPES = [
  "ISTJ", "ISFJ", "INFJ", "INTJ", "ISTP", "ISFP", "INFP", "INTP",
  "ESTP", "ESFP", "ENFP", "ENTP", "ESTJ", "ESFJ", "ENFJ", "ENTJ",
] as const;
export type Mbti = (typeof MBTI_TYPES)[number];

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 한국 시간 기준 오늘 날짜 "YYYY-MM-DD" */
export function todayKst(now: Date): string {
  return new Date(now.getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
}

export interface FortuneInput {
  /** "YYYY-MM-DD" */
  birthDate: string;
  mbti?: Mbti;
}

export interface Fortune {
  chineseZodiac: string;
  westernZodiac: string;
  numbers: number[];
}

export function isValidBirthDate(birthDate: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return false;
  const date = new Date(`${birthDate}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === birthDate;
}

/** 날짜와 입력값으로 정해지는 오늘의 번호. 같은 날 같은 입력이면 같은 번호. */
export function todayFortune(today: string, { birthDate, mbti }: FortuneInput): Fortune {
  const [year, month, day] = birthDate.split("-").map(Number);
  const zodiacAnimal = chineseZodiac(year);
  const zodiacSign = westernZodiac(month, day);
  const seed = ["today", today, birthDate, zodiacAnimal, zodiacSign, mbti ?? "-"].join(":");
  return {
    chineseZodiac: zodiacAnimal,
    westernZodiac: zodiacSign,
    numbers: pickRandomNumbers(6, seededRandom(seed)),
  };
}
