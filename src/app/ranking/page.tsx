import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PrizeRanking, RANKING_LIMITS } from "@/components/ranking/PrizeRanking";
import { formatCount, formatDateKo, formatWonShort } from "@/lib/format";
import { draws, latestDraw } from "@/lib/lotto/data";
import { carryoverCount, RANKING_CRITERIA, rankDraws, type RankedDraw, type RankingKey } from "@/lib/lotto/prizeRanking";
import { pageMetadata } from "@/lib/metadata";

const MAX_LIMIT = RANKING_LIMITS[RANKING_LIMITS.length - 1];

const rankings = Object.fromEntries(
  RANKING_CRITERIA.map((c) => [c.key, rankDraws(draws, c.key, MAX_LIMIT)]),
) as Record<RankingKey, RankedDraw[]>;

const [highest] = rankings["prize-high"];
const [lowest] = rankings["prize-low"];
const [mostWinners] = rankings.winners;

export const metadata: Metadata = pageMetadata({
  title: "역대 로또 1등 당첨금 순위 - 최고·최저 당첨금, 당첨자 많은 회차",
  description: `로또 1회부터 ${latestDraw.round}회까지 1등 당첨금 순위. 역대 최고 1등 당첨금은 ${highest.draw.round}회 ${formatWonShort(highest.draw.prizes[0])}, 최저는 ${lowest.draw.round}회 ${formatWonShort(lowest.draw.prizes[0])}. 1등 당첨자가 많았던 회차와 총 당첨금 순위도 봅니다.`,
  path: "/ranking",
});

export default function PrizeRankingPage() {
  return (
    <div className="space-y-4 lg:space-y-5">
      <Breadcrumbs trail={[{ name: "역대 당첨금 순위", path: "/ranking" }]} />
      <PageHeader eyebrow="당첨 정보" title="역대 1등 당첨금 순위" description={<RankingSummary />} />
      <RecordHighlights />
      <Card>
        <PrizeRanking rankings={rankings} />
      </Card>
      <AdSlot name="ranking-bottom" />
      <p className="text-sm text-zinc-600">
        당첨금을 받으면 세금을 떼고 얼마가 남는지는{" "}
        <Link href="/tax" className="underline">
          실수령액 계산기
        </Link>
        에서 볼 수 있습니다.
      </p>
    </div>
  );
}

function RecordHighlights() {
  const records = [
    { label: "역대 최고 1인당", draw: highest.draw, value: formatWonShort(highest.draw.prizes[0]) },
    { label: "역대 최저 1인당", draw: lowest.draw, value: formatWonShort(lowest.draw.prizes[0]) },
    { label: "1등 최다 당첨", draw: mostWinners.draw, value: `${formatCount(mostWinners.draw.winners[0])}명` },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-3 lg:gap-5">
      {records.map((r) => (
        <Link key={r.label} href={`/round/${r.draw.round}`} className="press rounded-card block bg-white p-5">
          <span className="block text-[13px] font-semibold text-zinc-500">{r.label}</span>
          <span className="num mt-1 block text-2xl font-bold">{r.value}</span>
          <span className="mt-1 block text-sm text-zinc-500">
            {r.draw.round}회 · {formatDateKo(r.draw.date)}
          </span>
        </Link>
      ))}
    </div>
  );
}

function RankingSummary() {
  return (
    <p>
      1회부터 {latestDraw.round}회까지 역대 최고 1등 당첨금은 {highest.draw.round}회({formatDateKo(highest.draw.date)})의
      1인당 {formatWonShort(highest.draw.prizes[0])}, 가장 적었던 회차는 {lowest.draw.round}회의 1인당{" "}
      {formatWonShort(lowest.draw.prizes[0])}입니다. 1등이 가장 많이 나온 회차는 {mostWinners.draw.round}회로{" "}
      {formatCount(mostWinners.draw.winners[0])}명이 당첨됐습니다. 1등 당첨자 없이 이월된 {carryoverCount(draws)}개 회차는
      순위에서 뺐습니다.
    </p>
  );
}
