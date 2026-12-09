import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { Card, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { AdSlot } from "@/components/AdSlot";
import { GapList } from "@/components/stats/GapList";
import { StatsDashboard } from "@/components/stats/StatsDashboard";
import { draws, latestDraw } from "@/lib/lotto/data";
import { buildPeriodStats } from "@/lib/lotto/periodStats";
import { gaps } from "@/lib/lotto/stats";

const GAP_LIMIT = 10;

export const metadata: Metadata = pageMetadata({
  title: "로또 번호 통계 - 출현 횟수 순위·미출현 번호·홀짝 비율",
  description:
    "로또 6/45 전 회차 번호별 출현 횟수 순위, 오래 안 나온 번호, 같이 자주 나온 번호 쌍, 홀짝·저고 비율, 합계 구간, 연속번호 통계. 전체·최근 100회·50회·10회.",
  path: "/stats",
});

export default function StatsPage() {
  const periods = buildPeriodStats(draws);
  const longestGaps = gaps(draws).slice(0, GAP_LIMIT);

  return (
    <div className="space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow="분석"
        title="로또 번호 통계"
        description={`1회부터 ${latestDraw.round}회까지의 당첨번호로 계산했습니다. 지난 결과일 뿐 다음 회차 당첨 확률은 모든 번호가 같습니다.`}
      />

      <Card>
        <CardTitle title="오래 안 나온 번호" />
        <p className="-mt-2 mb-3 text-sm text-zinc-500">마지막으로 나온 뒤 지난 회차 수 ({latestDraw.round}회 기준)</p>
        <GapList gaps={longestGaps} />
      </Card>

      <AdSlot name="stats-middle" />

      <StatsDashboard periods={periods} />

      <p className="text-sm text-zinc-600">
        번호 하나를 자세히 보려면 위 번호를 누르세요. 내 번호의 과거 성적은{" "}
        <Link href="/simulator" className="underline">
          시뮬레이터
        </Link>
        에서 확인할 수 있습니다.
      </p>
    </div>
  );
}
