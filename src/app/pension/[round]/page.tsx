import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PensionNumber } from "@/components/pension/PensionNumber";
import { PensionPrizeTable } from "@/components/pension/PensionPrizeTable";
import { Card, CardTitle } from "@/components/ui/Card";
import { formatCount, formatDateKo } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { parseRouteInt } from "@/lib/params";
import { findPension, latestPension, pensionDraws } from "@/lib/pension/data";
import type { PensionDraw } from "@/lib/pension/types";

/** 빌드 때는 최근 1년치만 미리 만들고 나머지는 첫 방문 때 만들어 캐시한다(배포 용량 절약) */
const PRERENDERED_ROUNDS = 52;

export function generateStaticParams() {
  return pensionDraws.slice(-PRERENDERED_ROUNDS).map((d) => ({ round: String(d.round) }));
}

function drawFromParams(round: string): PensionDraw {
  const draw = findPension(parseRouteInt(round) ?? NaN);
  if (!draw) notFound();
  return draw;
}

function firstPrizeSummary(draw: PensionDraw): string {
  if (!draw.winners) return "";
  const [first] = draw.winners;
  return first ? ` 1등 ${first}매.` : " 1등 당첨 없음.";
}

export async function generateMetadata({ params }: PageProps<"/pension/[round]">): Promise<Metadata> {
  const draw = drawFromParams((await params).round);
  return pageMetadata({
    title: `연금복권720+ ${draw.round}회 당첨번호`,
    description: `연금복권720+ ${draw.round}회(${formatDateKo(draw.date)}) 1등 ${draw.group}조 ${draw.number}, 보너스 ${draw.bonus}.${firstPrizeSummary(draw)} 등수별 당첨금과 당첨 매수.`,
    path: `/pension/${draw.round}`,
  });
}

export default async function PensionRoundPage({ params }: PageProps<"/pension/[round]">) {
  const draw = drawFromParams((await params).round);
  return (
    <div className="space-y-4 lg:space-y-5">
      <Breadcrumbs trail={[{ name: "연금복권", path: "/pension" }, { name: `${draw.round}회`, path: `/pension/${draw.round}` }]} />
      <Card>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xl font-bold lg:text-2xl">연금복권720+ {draw.round}회 당첨번호</h1>
          <span className="text-sm text-zinc-500">{formatDateKo(draw.date)} 추첨</span>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-10 gap-y-4">
          <div>
            <p className="mb-2 text-[13px] font-semibold text-zinc-500">1등</p>
            <PensionNumber group={draw.group} number={draw.number} size="lg" />
          </div>
          <div>
            <p className="mb-2 text-[13px] font-semibold text-zinc-500">보너스 (조 상관없음)</p>
            <PensionNumber group={null} number={draw.bonus} size="lg" />
          </div>
        </div>
        <p className="mt-5 max-w-3xl leading-relaxed text-zinc-600">
          연금복권720+ {draw.round}회는 {formatDateKo(draw.date)}에 추첨되었습니다. 1등 번호는 {draw.group}조 {draw.number}이고
          보너스 번호는 {draw.bonus}입니다.
          {draw.winners &&
            ` 1등 ${formatCount(draw.winners[0])}매, 2등 ${formatCount(draw.winners[1])}매, 보너스 ${formatCount(draw.winners[7])}매가 당첨됐습니다.`}
        </p>
      </Card>

      <Card>
        <CardTitle title="등수별 당첨금과 당첨 매수" />
        <PensionPrizeTable winners={draw.winners} />
        {!draw.winners && <p className="mt-3 text-xs text-zinc-500">이 회차 당첨 매수는 아직 반영되지 않았습니다.</p>}
      </Card>

      <Link
        href={`/pension/check?group=${draw.group}&number=${draw.number}`}
        className="press rounded-card block bg-ink p-5 text-white"
      >
        <span className="font-bold">이 번호로 1회부터 매주 샀다면?</span>
        <span className="mt-1 block text-sm text-zinc-300">{draw.round}회 1등 번호의 전체 회차 성적 보기 ›</span>
      </Link>

      <AdSlot name="pension-round-bottom" />
      <nav aria-label="회차 이동" className="flex justify-between gap-3">
        {draw.round > 1 ? (
          <Link href={`/pension/${draw.round - 1}`} className="chip press">← {draw.round - 1}회</Link>
        ) : (
          <span />
        )}
        {draw.round < latestPension.round && (
          <Link href={`/pension/${draw.round + 1}`} className="chip press">{draw.round + 1}회 →</Link>
        )}
      </nav>
    </div>
  );
}
