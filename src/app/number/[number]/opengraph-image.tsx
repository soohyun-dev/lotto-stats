import { notFound } from "next/navigation";
import { draws } from "@/lib/lotto/data";
import { NUMBERS, numberDetail } from "@/lib/lotto/stats";
import { renderSiteCard } from "@/lib/og/pageImage";
import { OG_SIZE } from "@/lib/og/SimulationCard";
import { parseRouteInt } from "@/lib/params";

export const alt = "로또 번호별 출현 통계";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return NUMBERS.map((n) => ({ number: String(n) }));
}

export default async function Image({ params }: { params: Promise<{ number: string }> }) {
  const n = parseRouteInt((await params).number);
  if (n === null || !NUMBERS.includes(n)) notFound();
  const detail = numberDetail(draws, n, 0);
  return renderSiteCard({
    title: `로또 ${n}번 출현 통계`,
    subtitle: `1~${draws.length}회 ${detail.count}번 출현 · ${detail.rank}위 · 마지막 ${detail.lastRound ?? "-"}회`,
    numbers: [n],
  });
}
