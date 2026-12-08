"use client";

import { useEffect, useState } from "react";
import { nextDrawAt, splitRemaining, type Remaining } from "@/lib/lotto/schedule";

const TICK_MS = 1000;

/** 다음 추첨까지 남은 시간. 현재 시각은 브라우저에서만 읽는다(정적 HTML 에는 자리만). */
export function NextDrawCountdown() {
  const remaining = useRemainingUntilNextDraw();
  return (
    <p className="text-sm text-zinc-600" aria-live="off">
      다음 추첨(토 20:35)까지{" "}
      <strong className="tabular-nums text-zinc-900">{remaining ? formatRemaining(remaining) : "--"}</strong>
    </p>
  );
}

function useRemainingUntilNextDraw(): Remaining | null {
  const [remaining, setRemaining] = useState<Remaining | null>(null);
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setRemaining(splitRemaining(nextDrawAt(now).getTime() - now.getTime()));
    };
    update();
    const timer = setInterval(update, TICK_MS);
    return () => clearInterval(timer);
  }, []);
  return remaining;
}

const pad = (n: number) => String(n).padStart(2, "0");

function formatRemaining({ days, hours, minutes, seconds }: Remaining) {
  return `${days}일 ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}
