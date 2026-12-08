import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { formatDateKo, formatWonShort } from "@/lib/format";
import { findDraw, latestDraw } from "@/lib/lotto/data";
import { ogFontOptions } from "@/lib/og/font";
import { OG_SIZE } from "@/lib/og/SimulationCard";
import { SiteCard } from "@/lib/og/SiteCard";
import { parseRouteInt } from "@/lib/params";

export const alt = "로또 회차별 당첨번호";
export const size = OG_SIZE;
export const contentType = "image/png";

/** 최신 회차만 빌드 때 만들고 나머지는 첫 요청 때 만들어 저장한다(빌드 시간 절약) */
export function generateStaticParams() {
  return [{ round: String(latestDraw.round) }];
}

export default async function Image({ params }: { params: Promise<{ round: string }> }) {
  const draw = findDraw(parseRouteInt((await params).round) ?? NaN);
  if (!draw) notFound();
  const firstPrize = draw.winners[0] ? `1등 ${draw.winners[0]}명 · 각 ${formatWonShort(draw.prizes[0])}` : "1등 당첨자 없음";
  return new ImageResponse(
    <SiteCard
      title={`로또 ${draw.round}회 당첨번호`}
      subtitle={`${formatDateKo(draw.date)} · ${firstPrize}`}
      numbers={draw.numbers}
      bonus={draw.bonus}
    />,
    { ...size, fonts: await ogFontOptions() },
  );
}
