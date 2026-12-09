"use client";

import { useEffect, useMemo, useState } from "react";
import { FunDisclaimer } from "@/components/FunDisclaimer";
import { NumberPicker, TICKET_SIZE } from "@/components/NumberPicker";
import { ResultPlaceholder } from "@/components/ui/ResultPlaceholder";
import { encodeShare, isValidTicket, periodLabel, periodStartRound, simulate, type Period } from "@/lib/lotto/simulator";
import { useDraws } from "@/lib/lotto/useDraws";
import { pickRandomNumbers } from "@/lib/random";
import { PeriodSelector } from "./PeriodSelector";
import { ShareActions } from "./ShareActions";
import { SimulationReport } from "./SimulationReport";

export const SIMULATOR_PATH = "/simulator";

interface SimulatorProps {
  latestYear: number;
  initialTicket?: number[];
  initialPeriod?: Period;
}

export function Simulator({ latestYear, initialTicket = [], initialPeriod = { kind: "all" } }: SimulatorProps) {
  const draws = useDraws();
  const [ticket, setTicket] = useState<number[]>(initialTicket);
  const [period, setPeriod] = useState<Period>(initialPeriod);
  const isComplete = isValidTicket(ticket);
  const sharePath = isComplete ? `${SIMULATOR_PATH}/${encodeShare(ticket, period)}` : null;

  const result = useMemo(() => {
    if (!draws || !isComplete) return null;
    return simulate(draws, ticket, { fromRound: periodStartRound(draws, period) });
  }, [draws, isComplete, ticket, period]);

  useShareUrl(sharePath);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(340px,420px)_1fr] lg:gap-5">
      <section className="rounded-card space-y-5 bg-white p-5 lg:sticky lg:top-6 lg:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-bold">
            번호 {ticket.length}/{TICKET_SIZE}
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTicket(pickRandomNumbers())}
              className="press rounded-full bg-ink px-3.5 py-2 text-sm font-semibold text-white"
            >
              자동 선택
            </button>
            <button
              type="button"
              onClick={() => setTicket([])}
              className="chip press"
            >
              초기화
            </button>
          </div>
        </div>
        <NumberPicker selected={ticket} onChange={setTicket} />
        <PeriodSelector value={period} onChange={setPeriod} latestYear={latestYear} />
        <FunDisclaimer />
      </section>

      <ResultArea isComplete={isComplete} isLoading={!draws}>
        {result && sharePath && (
          <>
            <SimulationReport result={result} />
            <ShareActions
              sharePath={sharePath}
              title={`내 번호 ${result.ticket.join(", ")}로 ${periodLabel(period)} 샀다면?`}
            />
          </>
        )}
      </ResultArea>
    </div>
  );
}

function ResultArea({
  isComplete,
  isLoading,
  children,
}: {
  isComplete: boolean;
  isLoading: boolean;
  children: React.ReactNode;
}) {
  if (!isComplete) {
    return <ResultPlaceholder text="번호 6개를 고르면 결과가 바로 나옵니다." />;
  }
  if (isLoading) {
    return <ResultPlaceholder text="당첨 기록을 불러오는 중…" />;
  }
  return (
    <section aria-live="polite" className="min-w-0 space-y-4">
      {children}
    </section>
  );
}

/** 결과가 있으면 주소창을 공유 주소로 바꿔 새로고침·복사해도 같은 결과가 나오게 한다 */
function useShareUrl(sharePath: string | null) {
  useEffect(() => {
    if (sharePath && window.location.pathname !== sharePath) {
      window.history.replaceState(null, "", sharePath);
    }
  }, [sharePath]);
}
