import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { AdSlot } from "@/components/AdSlot";
import { TicketHistoryChecker } from "@/components/check/TicketHistoryChecker";
import { latestDraw } from "@/lib/lotto/data";

export const metadata: Metadata = pageMetadata({
  title: "내 로또 번호 1등 이력 조회 - 과거 1등·2등 당첨 확인",
  description:
    "로또 번호 6개를 고르면 1회부터 최신 회차까지 그 조합이 1등이나 2등에 당첨된 적이 있는지 바로 확인합니다.",
  path: "/check",
});

export default function CheckPage() {
  return (
    <div className="space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow="분석"
        title="내 번호, 1등 된 적 있을까?"
        description={`1회부터 ${latestDraw.round}회까지 같은 조합이 1등이나 2등에 당첨된 회차를 찾아 줍니다. 입력한 번호는 "내 번호에 저장"을 누를 때만 이 기기에 남습니다.`}
      />
      <TicketHistoryChecker />
      <AdSlot name="check-bottom" />
    </div>
  );
}
