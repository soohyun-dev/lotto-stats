import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { PensionNumber } from "@/components/pension/PensionNumber";
import { PensionPrizeTable } from "@/components/pension/PensionPrizeTable";
import { PensionRecentList } from "@/components/pension/PensionRecentList";
import { Card, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDateKo } from "@/lib/format";
import { latestPension, pensionDraws } from "@/lib/pension/data";
import { pageMetadata } from "@/lib/metadata";

const RECENT_LIMIT = 100;

export const metadata: Metadata = pageMetadata({
  title: "연금복권720+ 당첨번호 - 최신 회차·지난 회차 조회",
  description: `연금복권720+ ${latestPension.round}회(${formatDateKo(latestPension.date)}) 1등 ${latestPension.group}조 ${latestPension.number}, 보너스 ${latestPension.bonus}. 1회부터 최신 회차까지 당첨번호와 등수별 당첨금(1등 월 700만원 × 20년).`,
  path: "/pension",
});

export default function PensionPage() {
  const recent = pensionDraws.slice(-RECENT_LIMIT).reverse();
  return (
    <div className="space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow="연금복권720+"
        title="연금복권 당첨번호"
        description={`매주 목요일 추첨하는 연금복권720+의 1회(${formatDateKo(pensionDraws[0].date)})부터 ${latestPension.round}회까지 당첨번호입니다.`}
      />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5">
        <Card>
          <CardTitle title={`최신 ${latestPension.round}회 당첨번호`} action={{ href: `/pension/${latestPension.round}`, label: "자세히" }} />
          <p className="mb-4 text-sm text-zinc-500">{formatDateKo(latestPension.date)} 추첨</p>
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-[13px] font-semibold text-zinc-500">1등</p>
              <PensionNumber group={latestPension.group} number={latestPension.number} size="lg" />
            </div>
            <div>
              <p className="mb-2 text-[13px] font-semibold text-zinc-500">보너스 (조 상관없음)</p>
              <PensionNumber group={null} number={latestPension.bonus} size="lg" />
            </div>
          </div>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <Link href="/pension/check" className="press rounded-2xl bg-ink p-4 font-bold text-white">
              내 번호 당첨 확인 ›
              <span className="mt-1 block text-sm font-normal text-zinc-300">1회부터 같은 번호로 샀다면?</span>
            </Link>
            <Link href="/pension/stats" className="press rounded-2xl bg-canvas p-4 font-bold">
              연금복권 통계 ›
              <span className="mt-1 block text-sm font-normal text-zinc-600">자리별 숫자·조별 1등 횟수</span>
            </Link>
          </div>
        </Card>
        <Card>
          <CardTitle title="등수별 당첨금" />
          <PensionPrizeTable winners={latestPension.winners} />
          <p className="mt-3 text-xs text-zinc-500">
            한 장 1,000원. 당첨금은 세금을 떼기 전 금액입니다.
            {latestPension.winners && ` 오른쪽은 ${latestPension.round}회 당첨 매수입니다.`}
          </p>
        </Card>
      </div>

      <Card>
        <CardTitle title="지난 회차 당첨번호" />
        <PensionRecentList draws={recent} />
      </Card>
      <AdSlot name="pension-bottom" />
    </div>
  );
}
