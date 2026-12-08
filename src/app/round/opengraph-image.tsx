import { OG_SIZE } from "@/lib/og/SimulationCard";
import { staticPageImage } from "@/lib/og/pageImage";

export const alt = "최근 로또 당첨번호";
export const size = OG_SIZE;
export const contentType = "image/png";

export default staticPageImage({ title: "최근 로또 당첨번호", subtitle: "최근 10회 · 20회 · 30회 당첨번호 모아보기" });
