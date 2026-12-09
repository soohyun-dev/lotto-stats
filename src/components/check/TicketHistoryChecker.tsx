"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BallRow } from "@/components/LottoBall";
import { Card, CardTitle } from "@/components/ui/Card";
import { ResultPlaceholder } from "@/components/ui/ResultPlaceholder";
import {
  InputPanel,
  ResultPane,
  SplitLayout,
} from "@/components/ui/SplitLayout";
import { NumberPicker, TICKET_SIZE } from "@/components/NumberPicker";
import { SaveTicketButton } from "@/components/myNumbers/SaveTicketButton";
import { formatDateKo, formatWon } from "@/lib/format";
import {
  encodeShare,
  isValidTicket,
  simulate,
  topPrizeHistory,
  type Match,
  type Win,
} from "@/lib/lotto/simulator";
import { useDraws } from "@/lib/lotto/useDraws";

export function TicketHistoryChecker() {
  const draws = useDraws();
  const [ticket, setTicket] = useState<number[]>([]);
  const isComplete = isValidTicket(ticket);

  const result = useMemo(
    () =>
      draws && isComplete ? simulate(draws, ticket, { closestLimit: 1 }) : null,
    [draws, isComplete, ticket],
  );

  return (
    <SplitLayout>
      <InputPanel label="번호 선택">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-bold">
            번호 {ticket.length}/{TICKET_SIZE}
          </h2>
          <button
            type="button"
            onClick={() => setTicket([])}
            className="chip press"
          >
            초기화
          </button>
        </div>
        <NumberPicker selected={ticket} onChange={setTicket} />
      </InputPanel>

      {!isComplete && (
        <ResultPlaceholder text="번호 6개를 고르면 바로 확인합니다." />
      )}
      {isComplete && !result && (
        <ResultPlaceholder text="당첨 기록을 불러오는 중…" />
      )}
      {result && (
        <CheckResult
          ticket={result.ticket}
          wins={topPrizeHistory(result)}
          closest={result.closest[0]}
          totalRounds={result.games}
        />
      )}
    </SplitLayout>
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
    <ResultPane>
      {wins.length ? (
        <Card>
          <CardTitle title={`이 번호가 1·2등이었던 회차 ${wins.length}번`} />
          <ul className="divide-y divide-zinc-100 text-sm">
            {wins.map((w) => (
              <li key={w.round} className="flex justify-between py-2">
                <Link href={`/round/${w.round}`} className="hover:underline">
                  {w.round}회{" "}
                  <span className="text-zinc-500">
                    ({formatDateKo(w.date)})
                  </span>
                </Link>
                <span>
                  <strong>{w.rank}등</strong>{" "}
                  {w.prize === null ? "당첨금 정보 없음" : formatWon(w.prize)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <p className="rounded-card bg-white p-5 text-[15px]">
          1회~{totalRounds}회 중 이 번호가{" "}
          <strong>1등이나 2등이었던 적은 없습니다.</strong>
        </p>
      )}
      {closest && <ClosestMatch match={closest} ticket={ticket} />}
      <SaveTicketButton numbers={ticket} />
      <Link
        href={`/simulator/${encodeShare(ticket, { kind: "all" })}`}
        className="press rounded-card block bg-ink p-5 font-bold text-white"
      >
        이 번호로 1회부터 샀다면 얼마를 벌었을까? ›
      </Link>
    </ResultPane>
  );
}

function ClosestMatch({ match, ticket }: { match: Match; ticket: number[] }) {
  return (
    <div className="rounded-card bg-white p-5">
      <p className="mb-2 text-sm">
        가장 많이 맞춘 회차:{" "}
        <Link
          href={`/round/${match.round}`}
          className="font-semibold underline"
        >
          {match.round}회
        </Link>{" "}
        ({match.matched}개{match.bonusMatched ? " + 보너스" : ""})
      </p>
      <BallRow
        numbers={match.numbers}
        bonus={match.bonus}
        size="sm"
        highlight={ticket}
      />
    </div>
  );
}
