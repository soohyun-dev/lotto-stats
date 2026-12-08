import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { SimulatorLayout } from "@/components/simulator/SimulatorLayout";

export const metadata: Metadata = pageMetadata({
  title: "내 번호로 1회부터 로또를 샀다면? 시뮬레이터",
  description:
    "번호 6개를 고르면 로또 1회부터 매주 1게임씩 샀을 때의 총 구매액, 등수별 당첨 횟수, 실제 당첨금 합계와 수익률을 계산합니다.",
  path: "/simulator",
});

export default function SimulatorPage() {
  return <SimulatorLayout />;
}
