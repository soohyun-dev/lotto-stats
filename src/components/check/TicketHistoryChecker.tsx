"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BallRow } from "@/components/LottoBall";
import { NumberPicker, TICKET_SIZE } from "@/components/NumberPicker";
import { formatDateKo, formatWon } from "@/lib/format";
import { encodeShare, isValidTicket, simulate, topPrizeHistory, type Match, type Win } from "@/lib/lotto/simulator";
import { useDraws } from "@/lib/lotto/useDraws";

export function TicketHistoryChecker() {
  const draws = useDraws();
  const [ticket, setTicket] = useState<number[]>([]);
  const isComplete = isValidTicket(ticket);

  const result = useMemo(
    () => (draws && isComplete ? simulate(draws, ticket, { closestLimit: 1 }) : null),
    [draws, isComplete, ticket],
  );

  return (
    <div className="space-y-6">
      <section className="space-y-3 rounded-2xl border border-zinc-200 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-700">
            번호 {ticket.length}/{TICKET_SIZE}
          </h2>
          <button type="button" onClick={() => setTicket([])} className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm">
            초기화
          </button>
        </div>
        <NumberPicker selected={ticket} onChange={setTicket} />
      </section>

      {!isComplete && <p className="text-center text-sm text-zinc-500">번호 6개를 고르면 바로 확인합니다.</p>}
      {isComplete && !result && <p className="text-center text-sm text-zinc-500">당첨 기록을 불러오는 중…</p>}
      {result && (
        <CheckResult
          ticket={result.ticket}
          wins={topPrizeHistory(result)}
          closest={result.closest[0]}
          totalRounds={result.games}
        />
      )}
    </div>
  );
}

interface CheckResultProps {
  ticket: number[];
  wins: Win[];
  closest?: Match;
  totalRounds: number;
}

function CheckResult({ ticket, wins, closest, totalRounds }: CheckResultProps) {
  return (
    <section aria-live="polite" className="space-y-4">
      {wins.length ? (
        <>
          <h2 className="text-lg font-bold">이 번호가 1·2등이었던 회차 {wins.length}번</h2>
          <ul className="divide-y divide-zinc-100 text-sm">
            {wins.map((w) => (
              <li key={w.round} className="flex justify-between py-2">
                <Link href={`/round/${w.round}`} className="hover:underline">
                  {w.round}회 <span className="text-zinc-500">({formatDateKo(w.date)})</span>
                </Link>
                <span>
                  <strong>{w.rank}등</strong> {w.prize === null ? "당첨금 정보 없음" : formatWon(w.prize)}
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="rounded-xl bg-zinc-50 p-4 text-sm">
          1회~{totalRounds}회 중 이 번호가 <strong>1등이나 2등이었던 적은 없습니다.</strong>
        </p>
      )}
      {closest && <ClosestMatch match={closest} ticket={ticket} />}
      <Link href={`/simulator/${encodeShare(ticket, { kind: "all" })}`} className="block text-sm underline">
        이 번호로 1회부터 샀다면 얼마를 벌었을까? →
      </Link>
    </section>
  );
}

function ClosestMatch({ match, ticket }: { match: Match; ticket: number[] }) {
  return (
    <div className="rounded-lg border border-zinc-200 p-3">
      <p className="mb-2 text-sm">
        가장 많이 맞춘 회차:{" "}
        <Link href={`/round/${match.round}`} className="font-semibold underline">
          {match.round}회
        </Link>{" "}
        ({match.matched}개{match.bonusMatched ? " + 보너스" : ""})
      </p>
      <BallRow numbers={match.numbers} bonus={match.bonus} size="sm" highlight={ticket} />
    </div>
  );
}
