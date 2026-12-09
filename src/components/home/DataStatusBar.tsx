"use client";

import type { ReactNode } from "react";
import { Pill } from "@/components/ui/Pill";
import { formatCount, formatDateKo, formatKstDateTime } from "@/lib/format";
import { dataFreshness, formatRemaining, nextDrawAt, nextUpdateAt, splitRemaining } from "@/lib/lotto/schedule";
import { useNow } from "@/lib/useNow";

const TICK_MS = 1000;
const PLACEHOLDER = "--";

export interface DataStatusBarProps {
  latestRound: number;
  /** 마지막 회차 추첨일 "YYYY-MM-DD" */
  latestDate: string;
  totalRounds: number;
  /** 사이트를 마지막으로 빌드한 시각 (ISO) */
  builtAt: string;
}

/** 홈 맨 위: 지금 보는 데이터가 언제 기준인지, 다음 추첨·갱신은 언제인지 */
export function DataStatusBar({ latestRound, latestDate, totalRounds, builtAt }: DataStatusBarProps) {
  const now = useNow(TICK_MS);
  const freshness = now ? dataFreshness(latestDate, now) : null;
  const nextDraw = now ? nextDrawAt(now) : null;

  return (
    <section aria-label="데이터 현황" className="rounded-card grid grid-cols-2 gap-px overflow-hidden bg-line lg:grid-cols-4">
      <StatusItem label="데이터 기준" value={`${latestRound}회까지 반영`} note={`${formatDateKo(latestDate)} 추첨`}>
        {freshness === "pending" ? (
          <Pill tone="warn">{latestRound + 1}회 집계 중</Pill>
        ) : (
          <Pill tone="good">
            <span className="h-1.5 w-1.5 rounded-full bg-good" aria-hidden="true" />
            최신
          </Pill>
        )}
      </StatusItem>
      <StatusItem
        label="다음 추첨까지"
        value={nextDraw && now ? formatRemaining(splitRemaining(nextDraw.getTime() - now.getTime())) : PLACEHOLDER}
        note={nextDraw ? formatKstDateTime(nextDraw) : "매주 토요일 20:35"}
      />
      <StatusItem
        label="다음 자동 갱신"
        value={now ? formatKstDateTime(nextUpdateAt(now)) : "토요일 22:00"}
        note="추첨 결과를 자동으로 받아 반영"
      />
      <StatusItem
        label="마지막 업데이트"
        value={formatKstDateTime(new Date(builtAt))}
        note={`동행복권 공개 결과 · 1~${formatCount(totalRounds)}회 전체`}
      />
    </section>
  );
}

interface StatusItemProps {
  label: string;
  value: string;
  note: string;
  children?: ReactNode;
}

function StatusItem({ label, value, note, children }: StatusItemProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1 bg-white p-4 lg:p-5">
      <div className="flex min-h-7 items-center justify-between gap-2">
        <p className="text-[13px] font-semibold text-zinc-500">{label}</p>
        {children}
      </div>
      <p className="num text-[15px] font-bold sm:text-[17px] lg:text-xl" aria-live="off">
        {value}
      </p>
      <p className="text-xs text-zinc-500">{note}</p>
    </div>
  );
}
