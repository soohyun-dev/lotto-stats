import type { Metadata } from "next";
import { formatSignedPercent } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { SimulatorLayout } from "@/components/simulator/SimulatorLayout";
import { resolveShare, SAMPLE_SHARE_CODES } from "./shared";

export function generateStaticParams() {
  return SAMPLE_SHARE_CODES.map((code) => ({ code }));
}

export async function generateMetadata({ params }: PageProps<"/simulator/[code]">): Promise<Metadata> {
  const { code } = await params;
  const { ticket, result, periodText } = resolveShare(code);
  return pageMetadata({
    title: `${ticket.join(", ")}로 ${periodText} 샀다면? 수익률 ${formatSignedPercent(result.returnRate)}`,
    description: `로또 번호 ${ticket.join(", ")}로 ${periodText} 매주 1게임씩 샀을 때 결과: 총 ${result.games}게임, 수익률 ${formatSignedPercent(result.returnRate)}.`,
    path: `/simulator/${code}`,
    noIndex: true,
  });
}

export default async function SharedSimulatorPage({ params }: PageProps<"/simulator/[code]">) {
  const { ticket, period } = resolveShare((await params).code);
  return <SimulatorLayout initialTicket={ticket} initialPeriod={period} />;
}
