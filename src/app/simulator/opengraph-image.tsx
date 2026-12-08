import { ImageResponse } from "next/og";
import { ogFontOptions } from "@/lib/og/font";
import { OG_SIZE, SimulatorIntroCard } from "@/lib/og/SimulationCard";

export const alt = "내 번호로 1회부터 로또를 샀다면? 시뮬레이터";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(<SimulatorIntroCard />, { ...size, fonts: await ogFontOptions() });
}
