import { OG_SIZE } from "@/lib/og/SimulationCard";
import { staticPageImage } from "@/lib/og/pageImage";

export const alt = "로또 번호 통계";
export const size = OG_SIZE;
export const contentType = "image/png";

export default staticPageImage({ title: "로또 번호 통계", subtitle: "출현 횟수 순위 · 미출현 번호 · 홀짝 비율" });
