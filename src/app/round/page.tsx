import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { RECENT_COUNT_OPTIONS, RecentDraws } from "@/components/round/RecentDraws";
import { draws, latestDraw } from "@/lib/lotto/data";
import { pageMetadata } from "@/lib/metadata";

const MAX_RECENT = RECENT_COUNT_OPTIONS[RECENT_COUNT_OPTIONS.length - 1];

export const metadata: Metadata = pageMetadata({
  title: "최근 로또 당첨번호 - 최근 10회·20회·30회 당첨번호 모아보기",
  description: `로또 최근 회차 당첨번호를 한눈에. 최신 ${latestDraw.round}회부터 최근 10회·20회·30회·50회·100회 당첨번호와 보너스, 1등 당첨금을 모아 봅니다.`,
  path: "/round",
});

export default function RecentRoundsPage() {
  const recentDraws = draws.slice(-MAX_RECENT).reverse();
  return (
    <div className="space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow="당첨 정보"
        title="최근 당첨번호"
        description={`최신 ${latestDraw.round}회부터 거슬러 올라가며 당첨번호를 모아 봅니다. 회차를 누르면 등수별 당첨금을 볼 수 있습니다.`}
      />
      <Card>
        <RecentDraws draws={recentDraws} />
      </Card>
      <AdSlot name="recent-rounds-bottom" />
      <p className="text-sm text-zinc-600">
        번호별 출현 순위는{" "}
        <Link href="/stats" className="underline">
          통계
        </Link>
        에서 기간별로 볼 수 있습니다.
      </p>
    </div>
  );
}
