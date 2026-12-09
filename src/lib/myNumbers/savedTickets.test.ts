import { describe, expect, it } from "vitest";
import {
  MAX_SAVED_TICKETS,
  addTicket,
  parseSavedTickets,
  removeTicket,
  serializeSavedTickets,
  ticketId,
  type SavedTicket,
} from "./savedTickets";

const DAY = "2026-12-09";

function ticket(numbers: number[], savedAt = DAY): SavedTicket {
  return { id: ticketId(numbers), numbers: [...numbers].sort((a, b) => a - b), savedAt };
}

describe("parseSavedTickets", () => {
  it("저장한 값을 그대로 되읽는다", () => {
    const saved = [ticket([1, 2, 3, 4, 5, 6]), ticket([7, 8, 9, 10, 11, 12], "2026-12-01")];
    expect(parseSavedTickets(serializeSavedTickets(saved))).toEqual(saved);
  });

  it("비었거나 깨진 값은 빈 목록", () => {
    expect(parseSavedTickets(null)).toEqual([]);
    expect(parseSavedTickets("{")).toEqual([]);
    expect(parseSavedTickets('{"numbers":[1]}')).toEqual([]);
  });

  it("잘못된 항목과 중복은 버리고 번호는 정렬한다", () => {
    const raw = JSON.stringify([
      { numbers: [6, 5, 4, 3, 2, 1], savedAt: DAY },
      { numbers: [1, 2, 3, 4, 5, 6], savedAt: DAY },
      { numbers: [1, 2, 3, 4, 5, 46], savedAt: DAY },
      { numbers: [1, 1, 3, 4, 5, 6], savedAt: DAY },
      { numbers: [1, 2, 3, 4, 5, 7], savedAt: "어제" },
      "문자열",
    ]);
    expect(parseSavedTickets(raw)).toEqual([ticket([1, 2, 3, 4, 5, 6])]);
  });

  it(`최대 ${MAX_SAVED_TICKETS}개까지만 읽는다`, () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ numbers: [1, 2, 3, 4, 5, 6 + i], savedAt: DAY }));
    expect(parseSavedTickets(JSON.stringify(many))).toHaveLength(MAX_SAVED_TICKETS);
  });
});

describe("addTicket", () => {
  it("새 번호를 맨 앞에 정렬해서 넣는다", () => {
    const first = [ticket([1, 2, 3, 4, 5, 6])];
    const { tickets, status } = addTicket(first, [12, 11, 10, 9, 8, 7], DAY);
    expect(status).toBe("added");
    expect(tickets.map((t) => t.id)).toEqual(["7-8-9-10-11-12", "1-2-3-4-5-6"]);
  });

  it("같은 조합은 다시 넣지 않는다", () => {
    const first = [ticket([1, 2, 3, 4, 5, 6])];
    expect(addTicket(first, [6, 5, 4, 3, 2, 1], DAY)).toEqual({ tickets: first, status: "duplicate" });
  });

  it("잘못된 번호와 가득 찬 목록은 거절한다", () => {
    expect(addTicket([], [1, 2, 3], DAY).status).toBe("invalid");
    const full = Array.from({ length: MAX_SAVED_TICKETS }, (_, i) => ticket([1, 2, 3, 4, 5, 6 + i]));
    expect(addTicket(full, [40, 41, 42, 43, 44, 45], DAY).status).toBe("full");
  });
});

describe("removeTicket", () => {
  it("해당 번호만 지운다", () => {
    const list = [ticket([1, 2, 3, 4, 5, 6]), ticket([7, 8, 9, 10, 11, 12])];
    expect(removeTicket(list, "1-2-3-4-5-6")).toEqual([list[1]]);
  });
});
