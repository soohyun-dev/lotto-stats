import type { Draw } from "./types";

/** 전체 회차 데이터를 별도 청크로 불러온다(첫 화면 번들을 가볍게 유지). */
export async function loadDrawsClient(): Promise<Draw[]> {
  const mod = await import("@data/lotto.json");
  return mod.default as Draw[];
}
