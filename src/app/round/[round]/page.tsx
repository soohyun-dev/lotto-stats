import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { DrawHeadline } from "@/components/DrawHeadline";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Card, CardTitle } from "@/components/ui/Card";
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
import { StoreList } from "@/components/stores/StoreList";
import { roundStores } from "@/lib/stores/analysis";
import { storeData } from "@/lib/stores/data";
import { FIRST_STORE_ROUND } from "@/lib/stores/normalize";

/**
 * 빌드 때는 최근 회차만 미리 만든다. 나머지 회차는 처음 방문할 때 서버에서 만들어 캐시한다.
 * 전 회차(1,200개+)를 매 배포마다 만들면 배포 하나가 수백 MB 가 되어 저장 용량을 금방 채운다.
 */
const PRERENDERED_ROUNDS = 100;

export function generateStaticParams() {
  return draws.slice(-PRERENDERED_ROUNDS).map((d) => ({ round: String(d.round) }));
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
    <div className="space-y-4 lg:space-y-5">
      <Breadcrumbs trail={[{ name: "최근 당첨번호", path: "/round" }, { name: `${draw.round}회`, path: `/round/${draw.round}` }]} />
      <Card>
        <DrawHeadline draw={draw} as="h1" />
        <RoundSummary draw={draw} />
      </Card>

      <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
        <Card className="lg:col-span-2">
          <CardTitle title="등수별 당첨 결과" />
          <PrizeTable draw={draw} />
        </Card>
        <div className="grid content-start gap-4 lg:gap-5">
          <RoundAnalysis draw={draw} />
          <Link
            href={`/simulator/${encodeShare(draw.numbers, { kind: "all" })}`}
            className="press rounded-card block bg-ink p-5 text-white"
          >
            <span className="font-bold">이 번호로 1회부터 매주 샀다면?</span>
            <span className="mt-1 block text-sm text-zinc-300">{draw.round}회 당첨번호로 시뮬레이터 돌려보기 ›</span>
          </Link>
        </div>
      </div>

      <RoundStores draw={draw} />

      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
        <SimilarRounds draw={draw} />
        <Card>
          <CardTitle title="번호별 통계 보기" />
          <NumberLinks numbers={[...draw.numbers, draw.bonus]} />
        </Card>
      </div>

      <Link href={`/compare?a=${draw.round}`} className="press rounded-card block bg-white p-5 font-bold">
        {draw.round}회를 다른 회차와 비교하기 ›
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
    <p className="mt-5 max-w-3xl leading-relaxed text-zinc-600">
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
    <Card>
      <CardTitle title={`${draw.round}회 번호 분석`} />
      <dl className="grid grid-cols-2 gap-2">
        {facts.map((f) => (
          <div key={f.label} className="rounded-2xl bg-canvas p-3">
            <dt className="text-xs text-zinc-500">{f.label}</dt>
            <dd className="mt-1 font-bold">{f.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-zinc-500">
        전체 회차의 분포는{" "}
        <Link href="/stats" className="underline">
          통계
        </Link>
        에서 볼 수 있습니다.
      </p>
    </Card>
  );
}

function RoundStores({ draw }: { draw: Draw }) {
  // 판매점은 262회부터 공개되고, 1등이 없던 회차·아직 수집 전인 회차는 보여 줄 것이 없다
  if (draw.round < FIRST_STORE_ROUND || draw.round > storeData.lastRound || draw.winners[0] === 0) return null;
  const stores = roundStores(storeData, draw.round);
  if (!stores.length) return null;
  return (
    <Card>
      <CardTitle title={`${draw.round}회 1등 당첨 판매점`} action={{ href: "/store", label: "판매점 순위" }} />
      <StoreList items={stores.map((s) => ({ store: s.store, headline: `${s.count}장`, methods: s.methods }))} />
    </Card>
  );
}

function SimilarRounds({ draw }: { draw: Draw }) {
  const similar = similarDraws(draws, draw);
  if (!similar.length) return null;
  return (
    <Card>
      <CardTitle title="당첨번호가 많이 겹친 회차" />
      <ul className="space-y-2">
        {similar.map(({ draw: other, shared }) => (
          <li key={other.round} className="rounded-2xl bg-canvas p-3">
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
    </Card>
  );
}

function RoundNavigation({ round }: { round: number }) {
  const hasPrev = round > 1;
  const hasNext = round < latestDraw.round;
  return (
    <nav aria-label="회차 이동" className="flex justify-between text-sm">
      {hasPrev ? (
        <Link href={`/round/${round - 1}`} className="chip press bg-white px-4">
          ← {round - 1}회
        </Link>
      ) : (
        <span />
      )}
      {hasNext ? (
        <Link href={`/round/${round + 1}`} className="chip press bg-white px-4">
          {round + 1}회 →
        </Link>
      ) : (
        <Link href="/" className="chip press bg-white px-4">
          최신 회차
        </Link>
      )}
    </nav>
  );
}
