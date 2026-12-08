import { ImageResponse } from "next/og";
import { ogFontOptions } from "@/lib/og/font";
import { OG_SIZE, SimulationCard } from "@/lib/og/SimulationCard";
import { resolveShare, SAMPLE_SHARE_CODES } from "./shared";

export const alt = "로또 시뮬레이터 결과 카드";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return SAMPLE_SHARE_CODES.map((code) => ({ code }));
}

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const { result, periodText } = resolveShare((await params).code);
  return new ImageResponse(<SimulationCard result={result} periodText={periodText} />, {
    ...size,
    fonts: await ogFontOptions(),
  });
}
