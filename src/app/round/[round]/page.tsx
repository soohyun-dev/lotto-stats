import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { DrawHeadline } from "@/components/DrawHeadline";
import { JsonLd } from "@/components/JsonLd";
import { NumberLinks } from "@/components/NumberLinks";
import { PrizeTable } from "@/components/PrizeTable";
import { formatDateKo, formatWonShort } from "@/lib/format";
import { draws, findDraw, latestDraw } from "@/lib/lotto/data";
import { encodeShare } from "@/lib/lotto/simulator";
import type { Draw } from "@/lib/lotto/types";
import { pageMetadata } from "@/lib/metadata";
import { parseRouteInt } from "@/lib/params";
import { breadcrumbJsonLd } from "@/lib/structuredData";

export function generateStaticParams() {
  return draws.map((d) => ({ round: String(d.round) }));
}

function drawFromParams(round: string): Draw {
  const draw = findDraw(parseRouteInt(round) ?? NaN);
  if (!draw) notFound();
  return draw;
}

function firstPrizeSummary(draw: Draw) {
  const [winners] = draw.winners;
  return winners ? `1등 ${winners}명, 각 ${formatWonShort(draw.prizes[0])}` : "1등 당첨자 없음";
}

export async function generateMetadata({ params }: PageProps<"/round/[round]">): Promise<Metadata> {
  const draw = drawFromParams((await params).round);
  return pageMetadata({
    title: `로또 ${draw.round}회 당첨번호·당첨금`,
    description: `로또 ${draw.round}회(${formatDateKo(draw.date)}) 당첨번호 ${draw.numbers.join(", ")}, 보너스 ${draw.bonus}. ${firstPrizeSummary(draw)}. 등수별 당첨자 수와 당첨금.`,
    path: `/round/${draw.round}`,
  });
}

export default async function RoundPage({ params }: PageProps<"/round/[round]">) {
  const draw = drawFromParams((await params).round);
  return (
    <div className="space-y-8">
      <DrawHeadline draw={draw} as="h1" />
      <p className="text-sm text-zinc-600">
        {firstPrizeSummary(draw)} · 총 판매금액 {formatWonShort(draw.totalSales)}
      </p>

      <section>
        <h2 className="mb-2 text-lg font-bold">등수별 당첨 결과</h2>
        <PrizeTable draw={draw} />
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold">번호별 통계 보기</h2>
        <NumberLinks numbers={[...draw.numbers, draw.bonus]} />
      </section>

      <Link
        href={`/simulator/${encodeShare(draw.numbers, { kind: "all" })}`}
        className="block rounded-2xl bg-zinc-900 p-4 text-white"
      >
        <span className="font-bold">이 번호로 1회부터 매주 샀다면?</span>
        <span className="mt-1 block text-sm text-zinc-300">{draw.round}회 당첨번호로 시뮬레이터 돌려보기 →</span>
      </Link>

      <AdSlot name="round-bottom" />
      <RoundNavigation round={draw.round} />
      <JsonLd data={breadcrumbJsonLd([{ name: `${draw.round}회`, path: `/round/${draw.round}` }])} />
    </div>
  );
}

function RoundNavigation({ round }: { round: number }) {
  const hasPrev = round > 1;
  const hasNext = round < latestDraw.round;
  return (
    <nav aria-label="회차 이동" className="flex justify-between text-sm">
      {hasPrev ? (
        <Link href={`/round/${round - 1}`} className="rounded-full border border-zinc-300 px-4 py-2">
          ← {round - 1}회
        </Link>
      ) : (
        <span />
      )}
      {hasNext ? (
        <Link href={`/round/${round + 1}`} className="rounded-full border border-zinc-300 px-4 py-2">
          {round + 1}회 →
        </Link>
      ) : (
        <Link href="/" className="rounded-full border border-zinc-300 px-4 py-2">
          최신 회차
        </Link>
      )}
    </nav>
  );
}
