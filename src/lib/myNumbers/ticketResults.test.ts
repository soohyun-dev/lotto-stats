import { describe, expect, it } from "vitest";
import type { Draw } from "@/lib/lotto/types";
import { drawResult, sinceSaved } from "./ticketResults";

function draw(round: number, date: string, numbers: Draw["numbers"], bonus: number, winners = [1, 5, 50, 2000, 30000]): Draw {
  return {
    round,
    date,
    numbers,
    bonus,
    winners: winners as Draw["winners"],
    prizes: [2_000_000_000, 50_000_000, 1_500_000, 50_000, 5_000],
    totalSales: 100_000_000_000,
  };
}

const TICKET = [1, 2, 3, 4, 5, 6];
const DRAWS = [
  draw(1, "2026-11-21", [1, 2, 3, 10, 11, 12], 4),
  draw(2, "2026-11-28", [1, 2, 3, 4, 5, 40], 6),
  draw(3, "2026-12-05", [20, 21, 22, 23, 24, 25], 1),
  draw(4, "2026-12-12", [1, 2, 3, 4, 30, 31], 9, [0, 3, 40, 0, 20000]),
];

describe("drawResult", () => {
  it("맞춘 개수·등수·당첨금", () => {
    expect(drawResult(TICKET, DRAWS[1])).toEqual({
      round: 2,
      date: "2026-11-28",
      matched: 5,
      bonusMatched: true,
      rank: 2,
      prize: 50_000_000,
    });
  });

  it("낙첨이면 당첨금 null, 보너스 일치는 따로 표시", () => {
    expect(drawResult(TICKET, DRAWS[2])).toMatchObject({ matched: 0, bonusMatched: true, rank: 0, prize: null });
  });

  it("그 등수 당첨자가 없던 회차는 당첨금을 알 수 없음", () => {
    expect(drawResult(TICKET, DRAWS[3])).toMatchObject({ rank: 4, prize: null });
  });
});

describe("sinceSaved", () => {
  it("저장한 날 추첨부터 세고, 당첨은 최근 순", () => {
    const summary = sinceSaved(TICKET, DRAWS, "2026-11-28");
    expect(summary.rounds).toBe(3);
    expect(summary.wins.map((w) => w.round)).toEqual([4, 2]);
    expect(summary.totalPrize).toBe(50_000_000);
  });

  it("저장 후 추첨이 없으면 0회", () => {
    expect(sinceSaved(TICKET, DRAWS, "2026-12-13")).toEqual({ rounds: 0, wins: [], totalPrize: 0 });
  });
});
