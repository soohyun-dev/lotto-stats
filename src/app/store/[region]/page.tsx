import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MethodTiles } from "@/components/stores/MethodTiles";
import { RegionBars } from "@/components/stores/RegionBars";
import { StoreList } from "@/components/stores/StoreList";
import { StoreNote } from "@/components/stores/StoreNote";
import { Card, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatCount } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { methodCounts, rankStores, regionSummaries, storeRecords } from "@/lib/stores/analysis";
import { storeData } from "@/lib/stores/data";
import { FIRST_STORE_ROUND } from "@/lib/stores/normalize";
import { REGIONS, regionBySlug, type Region } from "@/lib/stores/regions";

const TOP_LIMIT = 50;

export function generateStaticParams() {
  return REGIONS.map((r) => ({ region: r.slug }));
}

function regionFromParams(slug: string): Region {
  const region = regionBySlug(slug);
  if (!region) notFound();
  return region;
}

export async function generateMetadata({ params }: PageProps<"/store/[region]">): Promise<Metadata> {
  const region = regionFromParams((await params).region);
  const records = storeRecords(storeData, region.name);
  const [top] = records;
  const wins = records.reduce((sum, r) => sum + r.wins, 0);
  return pageMetadata({
    title: `${region.name} 로또 1등 당첨 판매점 순위`,
    description: `${region.name}에서 로또 1등이 나온 판매점 ${formatCount(records.length)}곳, 1등 ${formatCount(wins)}장(${FIRST_STORE_ROUND}~${storeData.lastRound}회).${top ? ` ${region.name} 1등 최다 판매점은 ${top.store.name}(${top.wins}번).` : ""} 자동·수동 비율과 판매점별 1등 회차.`,
    path: `/store/${region.slug}`,
  });
}

export default async function RegionStorePage({ params }: PageProps<"/store/[region]">) {
  const region = regionFromParams((await params).region);
  const records = storeRecords(storeData, region.name);
  const wins = records.reduce((sum, r) => sum + r.wins, 0);
  return (
    <div className="space-y-4 lg:space-y-5">
      <Breadcrumbs
        trail={[
          { name: "1등 판매점", path: "/store" },
          { name: region.name, path: `/store/${region.slug}` },
        ]}
      />
      <PageHeader
        eyebrow="1등 판매점"
        title={`${region.name} 1등 당첨 판매점`}
        description={`${FIRST_STORE_ROUND}회부터 ${storeData.lastRound}회까지 ${region.name}에서 1등 ${formatCount(wins)}장이 판매점 ${formatCount(records.length)}곳에서 나왔습니다.`}
      />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5">
        <Card>
          <CardTitle title={`${region.name} 1등 많이 나온 판매점 TOP ${TOP_LIMIT}`} />
          {records.length ? (
            <StoreList
              items={rankStores(records, TOP_LIMIT).map((r) => ({
                store: r.store,
                rank: r.rank,
                headline: `1등 ${r.wins}번`,
                methods: r.methods,
                rounds: r.rounds,
              }))}
            />
          ) : (
            <p className="text-sm text-zinc-500">아직 이 지역에서 나온 1등 기록이 없습니다.</p>
          )}
        </Card>
        <div className="grid content-start gap-4 lg:gap-5">
          <Card>
            <CardTitle title={`${region.name} 자동·수동 1등 비율`} />
            <MethodTiles counts={methodCounts(storeData, region.name)} />
          </Card>
          <Card>
            <CardTitle title="다른 지역" />
            <RegionBars regions={regionSummaries(storeData)} current={region.name} />
          </Card>
        </div>
      </div>
      <StoreNote firstRound={FIRST_STORE_ROUND} lastRound={storeData.lastRound} />
      <AdSlot name="store-region-bottom" />
    </div>
  );
}
