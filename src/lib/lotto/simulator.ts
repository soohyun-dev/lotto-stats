import type { Draw } from "./types";

export const TICKET_PRICE = 1000;

/** 0 = 낙첨, 1~5 = 등수 */
export type Rank = 0 | 1 | 2 | 3 | 4 | 5;

export function matchCount(ticket: readonly number[], numbers: readonly number[]): number {
  let c = 0;
  for (const n of ticket) if (numbers.includes(n)) c++;
  return c;
}

/** 1등 6개, 2등 5개+보너스, 3등 5개, 4등 4개, 5등 3개 */
export function rankOf(ticket: readonly number[], draw: Draw): Rank {
  const m = matchCount(ticket, draw.numbers);
  if (m === 6) return 1;
  if (m === 5) return ticket.includes(draw.bonus) ? 2 : 3;
  if (m === 4) return 4;
  if (m === 3) return 5;
  return 0;
}

export interface Win {
  round: number;
  date: string;
  rank: Exclude<Rank, 0>;
  /** 실제 1인당 당첨금. 그 회차에 해당 등수 당첨자가 없었으면 null (금액을 알 수 없음) */
  prize: number | null;
}

export interface Match {
  round: number;
  date: string;
  matched: number;
  bonusMatched: boolean;
  rank: Rank;
  numbers: Draw["numbers"];
  bonus: number;
}

export interface SimulationResult {
  ticket: number[];
  fromRound: number;
  toRound: number;
  games: number;
  spent: number;
  /** 금액을 아는 당첨금 합계 */
  totalPrize: number;
  /** (총 당첨금 - 총 구매액) / 총 구매액. 구매가 없으면 0 */
  returnRate: number;
  /** index 1~5 = 등수별 당첨 횟수 (index 0 은 낙첨 횟수) */
  rankCounts: [number, number, number, number, number, number];
  /** 당첨된 회차 (최근 순) */
  wins: Win[];
  /** 당첨금을 알 수 없는 당첨 횟수 */
  unknownPrizeWins: number;
  /** 맞춘 개수 → 회차 수. index 0~6 */
  matchHistogram: number[];
  /** 가장 아깝게 놓친 회차들: 1등이 아닌 회차 중 많이 맞춘 순 (같으면 보너스 일치, 최근 순) */
  closest: Match[];
}

/** 번호 6개 유효성: 1~45 정수, 중복 없음 */
export function isValidTicket(ticket: readonly number[]): boolean {
  return (
    ticket.length === 6 &&
    ticket.every((n) => Number.isInteger(n) && n >= 1 && n <= 45) &&
    new Set(ticket).size === 6
  );
}

export function simulate(
  draws: Draw[],
  ticketInput: readonly number[],
  { fromRound = 1, toRound = Infinity, closestLimit = 5 } = {},
): SimulationResult {
  if (!isValidTicket(ticketInput)) throw new Error("번호는 1~45 사이 서로 다른 6개여야 합니다");
  const ticket = [...ticketInput].sort((a, b) => a - b);
  const range = draws.filter((d) => d.round >= fromRound && d.round <= toRound);

  const rankCounts: SimulationResult["rankCounts"] = [0, 0, 0, 0, 0, 0];
  const matchHistogram = new Array<number>(7).fill(0);
  const wins: Win[] = [];
  const misses: Match[] = [];
  let totalPrize = 0;
  let unknownPrizeWins = 0;

  for (const d of range) {
    const matched = matchCount(ticket, d.numbers);
    const bonusMatched = ticket.includes(d.bonus);
    const rank = rankOf(ticket, d);
    matchHistogram[matched]++;
    rankCounts[rank]++;
    if (rank !== 0) {
      const known = d.winners[rank - 1] > 0;
      const prize = known ? d.prizes[rank - 1] : null;
      if (prize === null) unknownPrizeWins++;
      else totalPrize += prize;
      wins.push({ round: d.round, date: d.date, rank, prize });
    }
    if (rank !== 1) {
      misses.push({ round: d.round, date: d.date, matched, bonusMatched, rank, numbers: d.numbers, bonus: d.bonus });
    }
  }

  misses.sort(
    (a, b) => b.matched - a.matched || Number(b.bonusMatched) - Number(a.bonusMatched) || b.round - a.round,
  );
  wins.sort((a, b) => b.round - a.round);

  const games = range.length;
  const spent = games * TICKET_PRICE;
  return {
    ticket,
    fromRound: range.length ? range[0].round : fromRound,
    toRound: range.length ? range[range.length - 1].round : fromRound,
    games,
    spent,
    totalPrize,
    returnRate: spent ? (totalPrize - spent) / spent : 0,
    rankCounts,
    wins,
    unknownPrizeWins,
    matchHistogram,
    closest: misses.slice(0, closestLimit),
  };
}

/* ---------- 기간 ---------- */

export type Period =
  | { kind: "all" }
  | { kind: "years"; years: number }
  | { kind: "since"; year: number };

/** 기간 → 시작 회차. 기준일은 마지막 회차 추첨일(빌드 시점과 무관하게 결과가 같도록). */
export function periodStartRound(draws: Draw[], period: Period): number {
  if (!draws.length || period.kind === "all") return 1;
  let startDate: string;
  if (period.kind === "years") {
    const last = draws[draws.length - 1].date;
    const y = Number(last.slice(0, 4)) - period.years;
    startDate = `${y}${last.slice(4)}`;
    // 같은 날짜는 제외: 정확히 N년 전 회차는 포함하지 않는다
    const first = draws.find((d) => d.date > startDate);
    return first ? first.round : draws[draws.length - 1].round + 1;
  }
  startDate = `${period.year}-01-01`;
  const first = draws.find((d) => d.date >= startDate);
  return first ? first.round : draws[draws.length - 1].round + 1;
}

/* ---------- 공유 코드 (URL) ---------- */
// 형식: "1-2-3-4-5-6" (전체) | "1-2-3-4-5-6_10y" (최근 10년) | "1-2-3-4-5-6_b1990" (1990년부터)

export function encodeShare(ticket: readonly number[], period: Period): string {
  const nums = [...ticket].sort((a, b) => a - b).join("-");
  if (period.kind === "all") return nums;
  if (period.kind === "years") return `${nums}_${period.years}y`;
  return `${nums}_b${period.year}`;
}

export function decodeShare(code: string): { ticket: number[]; period: Period } | null {
  const m = /^(\d{1,2}(?:-\d{1,2}){5})(?:_(?:(\d{1,2})y|b(\d{4})))?$/.exec(code);
  if (!m) return null;
  const ticket = m[1].split("-").map(Number);
  if (!isValidTicket(ticket)) return null;
  ticket.sort((a, b) => a - b);
  if (m[2]) {
    const years = Number(m[2]);
    if (years < 1 || years > 30) return null;
    return { ticket, period: { kind: "years", years } };
  }
  if (m[3]) {
    const year = Number(m[3]);
    if (year < 1900 || year > 2100) return null;
    return { ticket, period: { kind: "since", year } };
  }
  return { ticket, period: { kind: "all" } };
}

export function periodLabel(period: Period): string {
  if (period.kind === "all") return "1회부터";
  if (period.kind === "years") return `최근 ${period.years}년`;
  return `${period.year}년부터`;
}

/* ---------- 1·2등 이력 ---------- */

const TOP_PRIZE_LOWEST_RANK = 2;

/** 이 번호가 1등 또는 2등이었던 회차 (최근 순) */
export function topPrizeHistory(result: SimulationResult): Win[] {
  return result.wins.filter((w) => w.rank <= TOP_PRIZE_LOWEST_RANK);
}
