import { ImageResponse } from "next/og";
import { formatDateKo } from "@/lib/format";
import { latestDraw } from "@/lib/lotto/data";
import { ogFontOptions } from "@/lib/og/font";
import { OG_SIZE } from "@/lib/og/SimulationCard";
import { SiteCard } from "@/lib/og/SiteCard";

export const alt = "로또 당첨번호·통계·시뮬레이터";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    <SiteCard
      title={`최신 ${latestDraw.round}회 당첨번호`}
      subtitle={`${formatDateKo(latestDraw.date)} 추첨 · 통계 · 1회부터 샀다면?`}
      numbers={latestDraw.numbers}
      bonus={latestDraw.bonus}
    />,
    { ...size, fonts: await ogFontOptions() },
  );
}
