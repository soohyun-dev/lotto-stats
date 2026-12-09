import type { Metadata } from "next";
import { Suspense } from "react";
import { AdSlot } from "@/components/AdSlot";
import { RoundCompare } from "@/components/compare/RoundCompare";
import { PageHeader } from "@/components/ui/PageHeader";
import { ResultPlaceholder } from "@/components/ui/ResultPlaceholder";
import { latestDraw } from "@/lib/lotto/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "로또 회차 비교 - 두 회차 당첨번호·당첨금 나란히 보기",
  description:
    "로또 두 회차를 골라 당첨번호, 겹친 번호, 1등 당첨자 수와 당첨금, 판매금액, 홀짝·합계를 나란히 비교합니다.",
  path: "/compare",
});

export default function ComparePage() {
  return (
    <div className="space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow="당첨 정보"
        title="회차 비교"
        description={`1회부터 ${latestDraw.round}회까지 두 회차를 골라 번호와 당첨금을 나란히 봅니다. 주소를 복사하면 같은 비교를 공유할 수 있어요.`}
      />
      <Suspense fallback={<ResultPlaceholder text="회차 데이터를 불러오는 중…" />}>
        <RoundCompare latestRound={latestDraw.round} />
      </Suspense>
      <AdSlot name="compare-bottom" />
    </div>
  );
}
