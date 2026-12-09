import type { Metadata } from "next";
import { Card, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { AdSlot } from "@/components/AdSlot";
import {
  TaxCalculator,
  type PrizePreset,
} from "@/components/tax/TaxCalculator";
import { TAX_CONFIG } from "@/config/tax";
import { formatWonShort } from "@/lib/format";
import { latestDraw } from "@/lib/lotto/data";

const PRESET_RANKS = [1, 2, 3] as const;

export const metadata: Metadata = pageMetadata({
  title: "로또 당첨금 실수령액 계산기 - 세금 22%·33% 자동 계산",
  description:
    "로또 당첨금을 넣으면 소득세와 지방소득세를 빼고 실제로 받는 금액을 계산합니다. 200만원 이하 비과세, 3억 이하 22%, 3억 초과분 33%.",
  path: "/tax",
});

export default function TaxPage() {
  const presets: PrizePreset[] = PRESET_RANKS.filter(
    (rank) => latestDraw.winners[rank - 1] > 0,
  ).map((rank) => ({
    label: `${latestDraw.round}회 ${rank}등 (${formatWonShort(latestDraw.prizes[rank - 1])})`,
    amount: latestDraw.prizes[rank - 1],
  }));

  return (
    <div className="space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow="도구"
        title="당첨금 실수령액 계산기"
        description="당첨금에서 원천징수되는 세금을 빼고 실제로 받는 금액을 계산합니다."
      />
      <TaxCalculator presets={presets} />
      <TaxRules />
      <AdSlot name="tax-bottom" />
    </div>
  );
}

function TaxRules() {
  const lowRate = TAX_CONFIG.incomeTaxRateLow * (1 + TAX_CONFIG.localTaxRatio);
  const highRate =
    TAX_CONFIG.incomeTaxRateHigh * (1 + TAX_CONFIG.localTaxRatio);
  const pct = (rate: number) => `${Math.round(rate * 100)}%`;
  return (
    <Card className="text-sm text-zinc-700">
      <CardTitle title="세금 기준" />
      <ul className="list-disc space-y-1 pl-5">
        <li>{formatWonShort(TAX_CONFIG.taxFreeLimit)} 이하: 세금 없음</li>
        <li>
          {formatWonShort(TAX_CONFIG.taxFreeLimit)} 초과 ~{" "}
          {formatWonShort(TAX_CONFIG.highBracketThreshold)} 이하: {pct(lowRate)}{" "}
          (소득세 {pct(TAX_CONFIG.incomeTaxRateLow)} + 지방소득세)
        </li>
        <li>
          {formatWonShort(TAX_CONFIG.highBracketThreshold)} 초과분:{" "}
          {pct(highRate)} (소득세 {pct(TAX_CONFIG.incomeTaxRateHigh)} +
          지방소득세)
        </li>
      </ul>
      <p className="mt-3 text-xs text-zinc-500">
        동행복권 당첨자 안내 기준이며 원 미만은 버립니다. 실제 지급액은 지급처
        계산에 따라 몇 원 차이 날 수 있습니다.
      </p>
    </Card>
  );
}
