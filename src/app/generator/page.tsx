import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { AdSlot } from "@/components/AdSlot";
import { ComboGenerator } from "@/components/generator/ComboGenerator";
import { draws } from "@/lib/lotto/data";
import { frequency } from "@/lib/lotto/stats";

const HOT_NUMBER_COUNT = 10;

export const metadata: Metadata = pageMetadata({
  title: "로또 번호 조합기 - 홀짝·합계·빈출 번호 조건으로 번호 생성",
  description:
    "홀짝 비율, 합계 구간, 빈출 번호 포함 개수, 연속번호 여부를 골라 조건에 맞는 로또 번호 조합 5개를 만들어 드립니다.",
  path: "/generator",
});

export default function GeneratorPage() {
  const hotNumbers = frequency(draws)
    .slice(0, HOT_NUMBER_COUNT)
    .map((c) => c.number);
  return (
    <div className="space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow="재미로 뽑기"
        title="조건으로 번호 만들기"
        description="원하는 조건을 고르면 그 조건을 모두 만족하는 조합을 무작위로 만듭니다."
      />
      <ComboGenerator hotNumbers={hotNumbers} />
      <AdSlot name="generator-bottom" />
    </div>
  );
}
