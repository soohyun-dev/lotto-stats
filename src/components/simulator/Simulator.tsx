"use client";

import { useEffect, useMemo, useState } from "react";
import { FunDisclaimer } from "@/components/FunDisclaimer";
import { NumberPicker, TICKET_SIZE } from "@/components/NumberPicker";
import { ResultPlaceholder } from "@/components/ui/ResultPlaceholder";
import {
  InputPanel,
  ResultPane,
  SplitLayout,
} from "@/components/ui/SplitLayout";
import {
  encodeShare,
  isValidTicket,
  periodLabel,
  periodStartRound,
  simulate,
  type Period,
} from "@/lib/lotto/simulator";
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

export function Simulator({
  latestYear,
  initialTicket = [],
  initialPeriod = { kind: "all" },
}: SimulatorProps) {
  const draws = useDraws();
  const [ticket, setTicket] = useState<number[]>(initialTicket);
  const [period, setPeriod] = useState<Period>(initialPeriod);
  const isComplete = isValidTicket(ticket);
  const sharePath = isComplete
    ? `${SIMULATOR_PATH}/${encodeShare(ticket, period)}`
    : null;

  const result = useMemo(() => {
    if (!draws || !isComplete) return null;
    return simulate(draws, ticket, {
      fromRound: periodStartRound(draws, period),
    });
  }, [draws, isComplete, ticket, period]);

  useShareUrl(sharePath);

  return (
    <SplitLayout>
      <InputPanel label="번호와 기간 선택">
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
        <PeriodSelector
          value={period}
          onChange={setPeriod}
          latestYear={latestYear}
        />
        <FunDisclaimer />
      </InputPanel>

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
    </SplitLayout>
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
  return <ResultPane>{children}</ResultPane>;
}

/** 결과가 있으면 주소창을 공유 주소로 바꿔 새로고침·복사해도 같은 결과가 나오게 한다 */
function useShareUrl(sharePath: string | null) {
  useEffect(() => {
    if (sharePath && window.location.pathname !== sharePath) {
      window.history.replaceState(null, "", sharePath);
    }
  }, [sharePath]);
}
