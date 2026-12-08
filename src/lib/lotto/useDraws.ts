"use client";

import { useEffect, useState } from "react";
import { loadDrawsClient } from "./loadDrawsClient";
import type { Draw } from "./types";

/** 클라이언트에서 전체 회차 데이터를 불러온다. 불러오는 중에는 null. */
export function useDraws(): Draw[] | null {
  const [draws, setDraws] = useState<Draw[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadDrawsClient().then((loaded) => {
      if (!cancelled) setDraws(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return draws;
}
