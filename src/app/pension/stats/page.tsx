import type { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DigitHeatmap } from "@/components/pension/DigitHeatmap";
import { Card, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatCount } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { latestPension, pensionDraws } from "@/lib/pension/data";
import { digitFrequency, groupFrequency } from "@/lib/pension/stats";

const digits = digitFrequency(pensionDraws);
const groups = groupFrequency(pensionDraws);
const topGroup = [...groups].sort((a, b) => b.count - a.count)[0];

export const metadata: Metadata = pageMetadata({
  title: "연금복권720+ 통계 - 자리별 숫자·조별 1등 횟수",
  description: `연금복권720+ 1회부터 ${latestPension.round}회까지 1등 번호의 자리별 숫자 출현 횟수와 1~5조별 1등 횟수. 1등이 가장 많이 나온 조는 ${topGroup.group}조(${topGroup.count}번).`,
  path: "/pension/stats",
});

export default function PensionStatsPage() {
  const maxGroup = Math.max(...groups.map((g) => g.count));
  return (
    <div className="space-y-4 lg:space-y-5">
      <Breadcrumbs trail={[{ name: "연금복권", path: "/pension" }, { name: "통계", path: "/pension/stats" }]} />
      <PageHeader
        eyebrow="연금복권720+"
        title="연금복권 통계"
        description={`1회부터 ${latestPension.round}회까지 ${formatCount(pensionDraws.length)}번의 1등 번호를 자리별·조별로 셌습니다.`}
      />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5">
        <Card>
          <CardTitle title="자리별 숫자 출현 횟수" />
          <DigitHeatmap table={digits} />
          <p className="mt-3 text-xs text-zinc-500">
            칸이 진할수록 그 자리에 많이 나온 숫자이고, 굵은 숫자가 자리마다 가장 많이 나온 값입니다. 매 회차 각 자리는 0~9가
            같은 확률로 뽑히므로 지난 횟수가 다음 결과를 바꾸지는 않습니다.
          </p>
        </Card>
        <Card>
          <CardTitle title="조별 1등 횟수" />
          <ol className="space-y-2">
            {groups.map((g) => (
              <li key={g.group} className="flex items-center gap-3">
                <span className="w-10 shrink-0 text-sm font-semibold">{g.group}조</span>
                <span className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-canvas" aria-hidden="true">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-brand" style={{ width: `${(g.count / maxGroup) * 100}%` }} />
                </span>
                <span className="num w-20 shrink-0 text-right text-sm">
                  <strong>{g.count}</strong>
                  <span className="text-zinc-500">번 · {Math.round((g.count / pensionDraws.length) * 100)}%</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-zinc-500">1등 조는 1~5조 중 하나가 같은 확률(20%)로 뽑힙니다.</p>
        </Card>
      </div>
      <AdSlot name="pension-stats-bottom" />
    </div>
  );
}
