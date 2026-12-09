import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LottoBall } from "@/components/LottoBall";
import { NumberLinks } from "@/components/NumberLinks";
import { Card, CardTitle } from "@/components/ui/Card";
import { formatDateKo, formatPercent } from "@/lib/format";
import { draws, findDraw } from "@/lib/lotto/data";
import {
  NUMBERS,
  numberDetail,
  recent,
  type NumberDetail,
} from "@/lib/lotto/stats";
import { pageMetadata } from "@/lib/metadata";
import { parseRouteInt } from "@/lib/params";

const RECENT_WINDOW = 100;
const COMPANION_LIMIT = 10;
const RECENT_APPEARANCE_LIMIT = 10;

export function generateStaticParams() {
  return NUMBERS.map((n) => ({ number: String(n) }));
}

function numberFromParams(value: string): number {
  const n = parseRouteInt(value);
  if (n === null || !NUMBERS.includes(n)) notFound();
  return n;
}

export async function generateMetadata({
  params,
}: PageProps<"/number/[number]">): Promise<Metadata> {
  const n = numberFromParams((await params).number);
  const detail = numberDetail(draws, n);
  return pageMetadata({
    title: `로또 ${n}번 출현 횟수·통계`,
    description: `로또 ${n}번은 1~${draws.length}회 동안 ${detail.count}번 나와 출현 순위 ${detail.rank}위. 마지막 출현 ${detail.lastRound ?? "-"}회, 함께 자주 나온 번호까지.`,
    path: `/number/${n}`,
  });
}

export default async function NumberPage({
  params,
}: PageProps<"/number/[number]">) {
  const n = numberFromParams((await params).number);
  const detail = numberDetail(draws, n, COMPANION_LIMIT);
  const recentCount = numberDetail(recent(draws, RECENT_WINDOW), n, 0).count;

  return (
    <div className="space-y-4 lg:space-y-5">
      <Breadcrumbs
        trail={[
          { name: "통계", path: "/stats" },
          { name: `${n}번`, path: `/number/${n}` },
        ]}
      />
      <Card>
        <header className="flex items-center gap-4">
          <LottoBall number={n} size="xl" />
          <div>
            <h1 className="text-2xl font-bold lg:text-[28px]">
              로또 {n}번 통계
            </h1>
            <p className="text-sm text-zinc-500">
              1~{draws.length}회 당첨번호 기준 (보너스 제외)
            </p>
          </div>
        </header>
        <NumberSummary detail={detail} recentCount={recentCount} />
      </Card>

      <NumberFacts detail={detail} recentCount={recentCount} />

      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
        <Card>
          <CardTitle title={`${n}번과 함께 자주 나온 번호`} />
          <ul className="grid grid-cols-5 gap-y-3">
            {detail.companions.map((c) => (
              <li
                key={c.number}
                className="flex flex-col items-center gap-1 text-xs text-zinc-500"
              >
                <NumberLinks numbers={[c.number]} size="sm" />
                {c.count}회
              </li>
            ))}
          </ul>
        </Card>

        <RecentAppearances
          rounds={detail.rounds.slice(-RECENT_APPEARANCE_LIMIT).reverse()}
        />
      </div>

      <AdSlot name="number-bottom" />

      <Card>
        <CardTitle
          title="다른 번호 보기"
          action={{ href: "/stats", label: "전체 번호 통계" }}
        />
        <NumberLinks numbers={NUMBERS.filter((x) => x !== n)} size="sm" />
      </Card>
    </div>
  );
}

function NumberSummary({
  detail,
  recentCount,
}: {
  detail: NumberDetail;
  recentCount: number;
}) {
  const expectedPerWindow = (RECENT_WINDOW * 6) / NUMBERS.length;
  const recentTrend =
    recentCount > expectedPerWindow
      ? "평균보다 자주"
      : recentCount < expectedPerWindow
        ? "평균보다 드물게"
        : "평균만큼";
  const lastSeen = detail.lastRound
    ? detail.gap === 0
      ? `가장 최근 회차인 ${detail.lastRound}회에도 나왔습니다`
      : `마지막으로 나온 회차는 ${detail.lastRound}회로, 그 뒤 ${detail.gap}회째 나오지 않고 있습니다`
    : "아직 한 번도 나오지 않았습니다";
  return (
    <p className="mt-5 max-w-3xl leading-relaxed text-zinc-600">
      로또 {detail.number}번은 1회부터 {draws.length}회까지 당첨번호로{" "}
      {detail.count}번 나와 45개 번호 중 출현 순위 {detail.rank}위입니다. 보너스
      번호로는 {detail.bonusCount}번 나왔습니다. 최근 {RECENT_WINDOW}회 동안은{" "}
      {recentCount}번 나와 {recentTrend} 나온 편이며, {lastSeen}.
    </p>
  );
}

function NumberFacts({
  detail,
  recentCount,
}: {
  detail: NumberDetail;
  recentCount: number;
}) {
  const facts = [
    { label: "출현 횟수", value: `${detail.count}회 (${detail.rank}위)` },
    { label: "출현 비율", value: formatPercent(detail.count / draws.length) },
    { label: `최근 ${RECENT_WINDOW}회`, value: `${recentCount}회` },
    { label: "보너스 출현", value: `${detail.bonusCount}회` },
    {
      label: "마지막 출현",
      value: detail.lastRound ? (
        <Link href={`/round/${detail.lastRound}`} className="underline">
          {detail.lastRound}회
        </Link>
      ) : (
        "없음"
      ),
    },
    {
      label: "미출현",
      value: detail.gap === 0 ? "최신 회차 출현" : `${detail.gap}회째`,
    },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-5">
      {facts.map((f) => (
        <div key={f.label} className="rounded-card bg-white p-4 lg:p-5">
          <dt className="text-[13px] font-semibold text-zinc-500">{f.label}</dt>
          <dd className="num mt-1 text-lg font-bold">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function RecentAppearances({ rounds }: { rounds: number[] }) {
  if (!rounds.length) return null;
  return (
    <Card>
      <CardTitle title="최근 출현 회차" />
      <ul className="divide-y divide-zinc-100 text-sm">
        {rounds.map((round) => (
          <li key={round} className="flex justify-between py-2">
            <Link href={`/round/${round}`} className="hover:underline">
              {round}회
            </Link>
            <span className="text-zinc-500">
              {formatDateKo(findDraw(round)!.date)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
