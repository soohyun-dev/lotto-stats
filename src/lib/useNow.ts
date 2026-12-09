"use client";

import { useEffect, useState } from "react";

/**
 * intervalMs 마다 갱신되는 현재 시각. 서버 렌더·첫 화면에서는 null
 * (정적 HTML 에 빌드 시각이 박히지 않도록 브라우저에서만 읽는다).
 */
export function useNow(intervalMs: number): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [intervalMs]);
  return now;
}
