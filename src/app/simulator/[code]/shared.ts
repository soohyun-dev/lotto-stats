import { notFound } from "next/navigation";
import { draws } from "@/lib/lotto/data";
import { decodeShare, periodLabel, periodStartRound, simulate } from "@/lib/lotto/simulator";

/** 공유 코드 → 시뮬레이션 결과. 잘못된 코드면 404. */
export function resolveShare(code: string) {
  const decoded = decodeShare(decodeURIComponent(code));
  if (!decoded) notFound();
  const result = simulate(draws, decoded.ticket, { fromRound: periodStartRound(draws, decoded.period) });
  return { ...decoded, result, periodText: periodLabel(decoded.period) };
}

/** 빌드 시 검증용으로 미리 만들어 두는 예시 공유 코드. 나머지는 첫 요청 때 만들어져 저장된다. */
export const SAMPLE_SHARE_CODES = ["1-2-3-4-5-6"];
