import { AdSlot } from "@/components/AdSlot";
import { PageHeader } from "@/components/ui/PageHeader";
import { latestDraw } from "@/lib/lotto/data";
import { Simulator } from "./Simulator";

type SimulatorLayoutProps = Omit<React.ComponentProps<typeof Simulator>, "latestYear">;

/** /simulator 와 공유 페이지가 함께 쓰는 화면 */
export function SimulatorLayout(props: SimulatorLayoutProps) {
  return (
    <div className="space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow="시뮬레이터"
        title="내 번호로 1회부터 샀다면?"
        description={`매주 1게임(1,000원)씩 같은 번호로 샀다고 치고, 회차마다 실제 1인당 당첨금으로 계산합니다. 최신 ${latestDraw.round}회까지 반영.`}
      />
      <Simulator latestYear={Number(latestDraw.date.slice(0, 4))} {...props} />
      <AdSlot name="simulator-bottom" />
    </div>
  );
}
