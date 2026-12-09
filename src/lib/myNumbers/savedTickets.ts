import { isValidTicket } from "@/lib/lotto/simulator";

/** 이 기기에 저장해 두는 번호 한 줄 */
export interface SavedTicket {
  /** 정렬한 번호를 이은 값. 같은 조합은 한 번만 저장된다 */
  id: string;
  numbers: number[];
  /** 저장한 날짜 "YYYY-MM-DD" (한국 시간) */
  savedAt: string;
}

export const MAX_SAVED_TICKETS = 20;

export type AddTicketStatus = "added" | "duplicate" | "full" | "invalid";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function ticketId(numbers: readonly number[]): string {
  return [...numbers].sort((a, b) => a - b).join("-");
}

function toSavedTicket(value: unknown): SavedTicket | null {
  if (typeof value !== "object" || value === null) return null;
  const { numbers, savedAt } = value as Record<string, unknown>;
  if (!Array.isArray(numbers) || !isValidTicket(numbers)) return null;
  if (typeof savedAt !== "string" || !DATE_PATTERN.test(savedAt)) return null;
  const sorted = [...numbers].sort((a, b) => a - b);
  return { id: ticketId(sorted), numbers: sorted, savedAt };
}

/** 저장된 문자열을 읽는다. 깨졌거나 형식이 맞지 않는 항목은 버린다(사용자가 직접 고칠 수 있는 값이라 믿지 않는다). */
export function parseSavedTickets(raw: string | null): SavedTicket[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const seen = new Set<string>();
  const tickets: SavedTicket[] = [];
  for (const item of data) {
    const ticket = toSavedTicket(item);
    if (!ticket || seen.has(ticket.id)) continue;
    seen.add(ticket.id);
    tickets.push(ticket);
    if (tickets.length === MAX_SAVED_TICKETS) break;
  }
  return tickets;
}

export function serializeSavedTickets(tickets: readonly SavedTicket[]): string {
  return JSON.stringify(tickets.map(({ numbers, savedAt }) => ({ numbers, savedAt })));
}

/** 새 번호를 맨 앞에 추가한다. 추가하지 못하면 목록은 그대로 */
export function addTicket(
  tickets: readonly SavedTicket[],
  numbers: readonly number[],
  savedAt: string,
): { tickets: SavedTicket[]; status: AddTicketStatus } {
  const unchanged = [...tickets];
  const ticket = toSavedTicket({ numbers, savedAt });
  if (!ticket) return { tickets: unchanged, status: "invalid" };
  if (tickets.some((t) => t.id === ticket.id)) return { tickets: unchanged, status: "duplicate" };
  if (tickets.length >= MAX_SAVED_TICKETS) return { tickets: unchanged, status: "full" };
  return { tickets: [ticket, ...tickets], status: "added" };
}

export function removeTicket(tickets: readonly SavedTicket[], id: string): SavedTicket[] {
  return tickets.filter((t) => t.id !== id);
}
