import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { DrawHeadline } from "@/components/DrawHeadline";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BallRow } from "@/components/LottoBall";
import { NumberLinks } from "@/components/NumberLinks";
import { PrizeTable } from "@/components/PrizeTable";
import { formatDateKo, formatWon, formatWonShort } from "@/lib/format";
import { draws, findDraw, latestDraw } from "@/lib/lotto/data";
import { drawProfile, similarDraws } from "@/lib/lotto/drawProfile";
import { encodeShare } from "@/lib/lotto/simulator";
import type { Draw } from "@/lib/lotto/types";
import { pageMetadata } from "@/lib/metadata";
import { parseRouteInt } from "@/lib/params";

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
      <Breadcrumbs trail={[{ name: "최근 당첨번호", path: "/round" }, { name: `${draw.round}회`, path: `/round/${draw.round}` }]} />
      <DrawHeadline draw={draw} as="h1" />
      <RoundSummary draw={draw} />

      <section>
        <h2 className="mb-2 text-lg font-bold">등수별 당첨 결과</h2>
        <PrizeTable draw={draw} />
      </section>

      <RoundAnalysis draw={draw} />
      <SimilarRounds draw={draw} />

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
    </div>
  );
}

function RoundSummary({ draw }: { draw: Draw }) {
  const [winners] = draw.winners;
  const firstPrize = winners
    ? `1등은 ${winners}명이 각 ${formatWon(draw.prizes[0])}을 받았고`
    : "1등 당첨자는 없었고";
  return (
    <p className="leading-relaxed text-zinc-700">
      로또 {draw.round}회는 {formatDateKo(draw.date)}에 추첨되었습니다. 당첨번호는 {draw.numbers.join(", ")}이고 보너스
      번호는 {draw.bonus}입니다. {firstPrize}, 이 회차 총 판매금액은 {formatWonShort(draw.totalSales)}입니다.
    </p>
  );
}

function RoundAnalysis({ draw }: { draw: Draw }) {
  const profile = drawProfile(draw);
  const facts = [
    { label: "홀짝", value: `${profile.oddCount} : ${profile.evenCount}` },
    { label: "저(1~22) : 고(23~45)", value: `${profile.lowCount} : ${profile.highCount}` },
    { label: "번호 합계", value: String(profile.sum) },
    { label: "연속번호", value: profile.longestRun > 1 ? `${profile.longestRun}연속` : "없음" },
  ];
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-bold">{draw.round}회 번호 분석</h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {facts.map((f) => (
          <div key={f.label} className="rounded-xl bg-zinc-50 p-3">
            <dt className="text-xs text-zinc-500">{f.label}</dt>
            <dd className="mt-1 font-bold">{f.value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-zinc-500">
        전체 회차의 분포는{" "}
        <Link href="/stats" className="underline">
          통계
        </Link>
        에서 볼 수 있습니다.
      </p>
    </section>
  );
}

function SimilarRounds({ draw }: { draw: Draw }) {
  const similar = similarDraws(draws, draw);
  if (!similar.length) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-bold">당첨번호가 많이 겹친 회차</h2>
      <ul className="space-y-2">
        {similar.map(({ draw: other, shared }) => (
          <li key={other.round} className="rounded-lg border border-zinc-200 p-3">
            <div className="mb-2 flex items-baseline justify-between text-sm">
              <Link href={`/round/${other.round}`} className="font-semibold hover:underline">
                {other.round}회
              </Link>
              <span className="text-zinc-500">{shared.length}개 겹침</span>
            </div>
            <BallRow numbers={other.numbers} size="sm" highlight={shared} />
          </li>
        ))}
      </ul>
    </section>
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
