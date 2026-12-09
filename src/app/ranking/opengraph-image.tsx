import { formatWonShort } from "@/lib/format";
import { draws } from "@/lib/lotto/data";
import { rankDraws } from "@/lib/lotto/prizeRanking";
import { OG_SIZE } from "@/lib/og/SimulationCard";
import { staticPageImage } from "@/lib/og/pageImage";

export const alt = "역대 로또 1등 당첨금 순위";
export const size = OG_SIZE;
export const contentType = "image/png";

const [highest] = rankDraws(draws, "prize-high", 1);

export default staticPageImage({
  title: "역대 1등 당첨금 순위",
  subtitle: `역대 최고 ${highest.draw.round}회 1인당 ${formatWonShort(highest.draw.prizes[0])}`,
});
