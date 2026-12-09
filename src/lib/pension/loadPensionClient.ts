"use client";

import { useEffect, useState } from "react";
import type { PensionDraw } from "./types";

/** 연금복권 전체 회차를 별도 청크로 불러온다. 불러오는 중에는 null */
export function usePensionDraws(): PensionDraw[] | null {
  const [draws, setDraws] = useState<PensionDraw[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    import("@data/pension.json").then((mod) => {
      if (!cancelled) setDraws(mod.default as PensionDraw[]);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return draws;
}
