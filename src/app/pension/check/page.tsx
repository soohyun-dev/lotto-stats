import type { Metadata } from "next";
import { Suspense } from "react";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PensionChecker } from "@/components/pension/PensionChecker";
import { PageHeader } from "@/components/ui/PageHeader";
import { ResultPlaceholder } from "@/components/ui/ResultPlaceholder";
import { pageMetadata } from "@/lib/metadata";
import { latestPension } from "@/lib/pension/data";

export const metadata: Metadata = pageMetadata({
  title: "연금복권720+ 당첨 확인 - 내 번호로 1회부터 샀다면?",
  description: `연금복권720+ 조와 번호 6자리를 넣으면 최신 ${latestPension.round}회 당첨 여부와 1회부터 매주 같은 번호로 샀을 때 등수별 당첨 횟수·당첨금을 보여 줍니다.`,
  path: "/pension/check",
});

export default function PensionCheckPage() {
  return (
    <div className="space-y-4 lg:space-y-5">
      <Breadcrumbs trail={[{ name: "연금복권", path: "/pension" }, { name: "당첨 확인", path: "/pension/check" }]} />
      <PageHeader
        eyebrow="연금복권720+"
        title="연금복권 당첨 확인"
        description="조와 번호 6자리로 최신 회차 결과와, 1회부터 매주 같은 번호로 샀다면 얼마를 받았을지 확인합니다."
      />
      <Suspense fallback={<ResultPlaceholder text="불러오는 중…" />}>
        <PensionChecker />
      </Suspense>
      <AdSlot name="pension-check-bottom" />
    </div>
  );
}
