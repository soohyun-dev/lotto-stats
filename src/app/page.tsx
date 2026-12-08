import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { DrawHeadline } from "@/components/DrawHeadline";
import { FunDisclaimer } from "@/components/FunDisclaimer";
import { NextDrawCountdown } from "@/components/NextDrawCountdown";
import { NumberLinks } from "@/components/NumberLinks";
import { formatCount, formatWonShort } from "@/lib/format";
import { draws, latestDraw } from "@/lib/lotto/data";
import { frequency } from "@/lib/lotto/stats";
import { pageMetadata } from "@/lib/metadata";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

const TOP_FREQUENT = 10;

export const metadata: Metadata = pageMetadata({
  title: `${SITE_NAME} - 로또 당첨번호·통계·시뮬레이터`,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  const topNumbers = frequency(draws).slice(0, TOP_FREQUENT);
  return (
    <div className="space-y-8">
      <h1 className="sr-only">로또 6/45 당첨번호와 통계</h1>

      <section className="space-y-4 rounded-2xl border border-zinc-200 p-4">
        <DrawHeadline draw={latestDraw} linkTitle />
        <FirstPrize />
        <NextDrawCountdown />
        <Link href="/round" className="block text-sm text-zinc-500 underline">
          최근 10회 당첨번호 모아보기 →
        </Link>
      </section>

      <Link href="/simulator" className="block rounded-2xl bg-zinc-900 p-5 text-white">
        <span className="text-lg font-extrabold">내 번호로 1회부터 샀다면?</span>
        <span className="mt-1 block text-sm text-zinc-300">
          {formatCount(draws.length)}주 동안 매주 1,000원씩 샀을 때 얼마를 벌었을지 계산해 보세요 →
        </span>
      </Link>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold">가장 많이 나온 번호 TOP {TOP_FREQUENT}</h2>
          <Link href="/stats" className="text-sm text-zinc-500 underline">
            전체 통계
          </Link>
        </div>
        <ol className="grid grid-cols-5 gap-3">
          {topNumbers.map((item, index) => (
            <li key={item.number} className="flex flex-col items-center gap-1 text-xs text-zinc-500">
              <span>{index + 1}위</span>
              <NumberLinks numbers={[item.number]} />
              <span>{item.count}회</span>
            </li>
          ))}
        </ol>
        <FunDisclaimer />
      </section>

      <AdSlot name="home-bottom" />
    </div>
  );
}

function FirstPrize() {
  const [winners] = latestDraw.winners;
  if (!winners) return <p className="text-sm text-zinc-600">1등 당첨자 없음</p>;
  return (
    <p className="text-sm text-zinc-600">
      1등 <strong className="text-zinc-900">{winners}명</strong>, 1인당{" "}
      <strong className="text-zinc-900">{formatWonShort(latestDraw.prizes[0])}</strong>
      <Link href={`/round/${latestDraw.round}`} className="ml-2 underline">
        등수별 당첨금
      </Link>
    </p>
  );
}
