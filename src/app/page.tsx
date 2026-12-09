import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { FunDisclaimer } from "@/components/FunDisclaimer";
import { DataStatusBar } from "@/components/home/DataStatusBar";
import { BallRow } from "@/components/LottoBall";
import { NumberLinks } from "@/components/NumberLinks";
import { NavIcon } from "@/components/shell/NavIcon";
import { Card, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatCount, formatDateKo, formatWon, formatWonShort } from "@/lib/format";
import { draws, latestDraw } from "@/lib/lotto/data";
import { rankDraws } from "@/lib/lotto/prizeRanking";
import { PRIZE_RANKS } from "@/lib/lotto/ranks";
import { frequency } from "@/lib/lotto/stats";
import type { Draw } from "@/lib/lotto/types";
import { pageMetadata } from "@/lib/metadata";
import type { NavIconName } from "@/lib/navigation";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

const TOP_FREQUENT = 10;
const RECENT_PREVIEW = 5;

const QUICK_LINKS: { href: string; icon: NavIconName; title: string; description: string }[] = [
  { href: "/my", icon: "bookmark", title: "내 번호", description: "저장해 두고 매주 결과 확인" },
  { href: "/today", icon: "sun", title: "오늘의 번호", description: "생년월일·띠·별자리로" },
  { href: "/dream", icon: "moon", title: "꿈해몽 번호", description: "돼지꿈, 똥꿈, 조상꿈…" },
  { href: "/generator", icon: "sliders", title: "조건 추천", description: "홀짝·합계 조건으로 조합" },
];

export const metadata: Metadata = pageMetadata({
  title: `${SITE_NAME} - 로또 당첨번호·통계·시뮬레이터`,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return (
    <div className="space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow="로또 6/45"
        title="이번 주 로또, 한눈에"
        description="흩어진 당첨 결과와 통계를 정리해서 보기 쉽게 보여 드려요."
      />
      <DataStatusBar
        latestRound={latestDraw.round}
        latestDate={latestDraw.date}
        totalRounds={draws.length}
        builtAt={process.env.SITE_BUILT_AT ?? new Date(0).toISOString()}
      />

      <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
        <LatestDrawCard draw={latestDraw} />
        <div className="grid gap-4 lg:gap-5">
          <SimulatorCta />
          <RecordCard />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <RecentDrawsCard />
        <TopNumbersCard />
      </div>

      <QuickLinks />
      <AdSlot name="home-bottom" />
    </div>
  );
}

function LatestDrawCard({ draw }: { draw: Draw }) {
  return (
    <Card className="lg:col-span-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-bold lg:text-2xl">
          <Link href={`/round/${draw.round}`} className="hover:underline">
            {draw.round}회 당첨번호
          </Link>
        </h2>
        <span className="text-sm text-zinc-500">{formatDateKo(draw.date)} 추첨</span>
      </div>
      <div className="mt-4">
        <BallRow numbers={draw.numbers} bonus={draw.bonus} size="xl" />
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-6">
        {PRIZE_RANKS.map((rank) => {
          const winners = draw.winners[rank - 1];
          return (
            <div key={rank} className={`rounded-2xl bg-canvas p-3 ${rank === 1 ? "col-span-2" : ""}`}>
              <dt className="text-xs font-semibold text-zinc-500">{rank}등</dt>
              <dd className="num mt-1 font-bold">{winners ? formatWonShort(draw.prizes[rank - 1]) : "당첨자 없음"}</dd>
              <dd className="num text-xs text-zinc-500">{formatCount(winners)}명</dd>
            </div>
          );
        })}
      </dl>
      <Link href={`/round/${draw.round}`} className="press mt-4 inline-block text-sm font-semibold text-brand-strong">
        등수별 당첨금·번호 분석 자세히 ›
      </Link>
    </Card>
  );
}

function SimulatorCta() {
  return (
    <Link href="/simulator" className="press rounded-card block bg-brand-strong p-5 text-white lg:p-6">
      <span className="block text-lg font-bold">내 번호로 1회부터 샀다면?</span>
      <span className="mt-1 block text-sm text-white">
        {formatCount(draws.length)}주 동안 매주 1,000원씩 샀을 때 얼마를 벌었을지 계산해 보세요
      </span>
      <span className="mt-4 inline-block rounded-xl bg-white px-3 py-1.5 text-sm font-bold text-brand-strong">시뮬레이터 열기 ›</span>
    </Link>
  );
}

function RecordCard() {
  const [{ draw: highest }] = rankDraws(draws, "prize-high", 1);
  return (
    <Card>
      <CardTitle title="역대 최고 1등 당첨금" as="h2" action={{ href: "/ranking", label: "순위" }} />
      <p className="num text-2xl font-bold">{formatWonShort(highest.prizes[0])}</p>
      <p className="mt-1 text-sm text-zinc-500">
        {highest.round}회 · {formatDateKo(highest.date)} · {formatWon(highest.prizes[0])}
      </p>
    </Card>
  );
}

function RecentDrawsCard() {
  const recent = draws.slice(-RECENT_PREVIEW).reverse();
  return (
    <Card>
      <CardTitle title={`최근 ${RECENT_PREVIEW}회 당첨번호`} action={{ href: "/round", label: "더 보기" }} />
      <ul className="divide-y divide-zinc-100">
        {recent.map((draw) => (
          <li key={draw.round}>
            <Link href={`/round/${draw.round}`} className="press flex flex-col gap-1.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="w-14 shrink-0 text-sm font-bold">{draw.round}회</span>
              <BallRow numbers={draw.numbers} bonus={draw.bonus} size="sm" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function TopNumbersCard() {
  const topNumbers = frequency(draws).slice(0, TOP_FREQUENT);
  return (
    <Card>
      <CardTitle title={`가장 많이 나온 번호 TOP ${TOP_FREQUENT}`} action={{ href: "/stats", label: "전체 통계" }} />
      <ol className="grid grid-cols-5 gap-y-4">
        {topNumbers.map((item, index) => (
          <li key={item.number} className="flex flex-col items-center gap-1 text-xs text-zinc-500">
            <span className="font-semibold">{index + 1}위</span>
            <NumberLinks numbers={[item.number]} />
            <span className="num">{item.count}회</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs text-zinc-500">1~{latestDraw.round}회 당첨번호 기준 (보너스 제외)</p>
      <FunDisclaimer className="mt-3" />
    </Card>
  );
}

function QuickLinks() {
  return (
    <section aria-label="바로가기" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
      {QUICK_LINKS.map((link) => (
        <Link key={link.href} href={link.href} className="press rounded-card flex items-center gap-3 bg-white p-4 lg:p-5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
            <NavIcon name={link.icon} />
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-bold">{link.title}</span>
            <span className="block truncate text-xs text-zinc-500">{link.description}</span>
          </span>
        </Link>
      ))}
    </section>
  );
}
