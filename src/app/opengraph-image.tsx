import { formatDateKo } from "@/lib/format";
import { latestDraw } from "@/lib/lotto/data";
import { renderSiteCard } from "@/lib/og/pageImage";
import { OG_SIZE } from "@/lib/og/SimulationCard";

export const alt = "로또 당첨번호·통계·시뮬레이터";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderSiteCard({
    title: `최신 ${latestDraw.round}회 당첨번호`,
    subtitle: `${formatDateKo(latestDraw.date)} 추첨 · 통계 · 1회부터 샀다면?`,
    numbers: latestDraw.numbers,
    bonus: latestDraw.bonus,
  });
}
