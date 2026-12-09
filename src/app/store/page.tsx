import type { Metadata } from "next";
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
import { methodCounts, onlineRecord, rankStores, regionSummaries, roundStores, storeRecords } from "@/lib/stores/analysis";
import { methodText } from "@/components/stores/StoreList";
import { storeData } from "@/lib/stores/data";
import { FIRST_STORE_ROUND } from "@/lib/stores/normalize";

const TOP_LIMIT = 30;

const records = storeRecords(storeData);
const topStores = rankStores(records, TOP_LIMIT);
const regions = regionSummaries(storeData);
const latestStores = roundStores(storeData, storeData.lastRound);
const [champion] = topStores;
const online = onlineRecord(storeData);

export const metadata: Metadata = pageMetadata({
  title: "로또 1등 당첨 판매점 - 1등 많이 나온 곳 순위·지역별·최신 회차",
  description: `로또 ${FIRST_STORE_ROUND}회부터 ${storeData.lastRound}회까지 1등이 나온 판매점 ${formatCount(records.length)}곳. 1등 최다 배출 판매점은 ${champion?.store.name}(${champion?.wins}번). 지역별 1등 횟수와 자동·수동 비율, 최신 회차 1등 판매점.`,
  path: "/store",
});

export default function StorePage() {
  return (
    <div className="space-y-4 lg:space-y-5">
      <Breadcrumbs trail={[{ name: "1등 판매점", path: "/store" }]} />
      <PageHeader
        eyebrow="당첨 정보"
        title="1등 당첨 판매점"
        description={`${FIRST_STORE_ROUND}회부터 ${storeData.lastRound}회까지 1등 ${formatCount(storeData.wins.length)}장이 판매점 ${formatCount(records.length)}곳${online ? `과 인터넷(${formatCount(online.wins)}장)` : ""}에서 나왔습니다. 1등이 많이 나온 곳, 지역별 횟수, 최신 회차 판매점을 한눈에 봅니다.`}
      />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5">
        <Card>
          <CardTitle title={`1등 많이 나온 판매점 TOP ${TOP_LIMIT}`} />
          <StoreList
            items={topStores.map((r) => ({
              store: r.store,
              rank: r.rank,
              headline: `1등 ${r.wins}번`,
              methods: r.methods,
              rounds: r.rounds,
            }))}
          />
        </Card>
        {/* 모바일에서는 최신 회차·지역이 긴 순위표에 묻히지 않도록 먼저 보여 준다 */}
        <div className="order-first grid content-start gap-4 lg:order-none lg:gap-5">
          <Card>
            <CardTitle title={`${storeData.lastRound}회 1등 판매점`} action={{ href: `/round/${storeData.lastRound}`, label: "회차 보기" }} />
            {latestStores.length ? (
              <StoreList
                items={latestStores.map((s) => ({ store: s.store, headline: `${s.count}장`, methods: s.methods }))}
              />
            ) : (
              <p className="text-sm text-zinc-500">이 회차는 1등 당첨자가 없었습니다.</p>
            )}
          </Card>
          <Card>
            <CardTitle title="자동·수동 1등 비율" />
            <MethodTiles counts={methodCounts(storeData)} />
          </Card>
          {online && (
            <Card>
              <CardTitle title="인터넷 구매 1등" />
              <p className="num text-2xl font-bold">{formatCount(online.wins)}장</p>
              <p className="mt-1 text-sm text-zinc-600">
                {online.rounds[online.rounds.length - 1]}회부터 동행복권 홈페이지에서 산 복권의 1등입니다 ({methodText(online.methods)}).
                실제 판매점이 아니라서 판매점 순위에서는 뺐습니다.
              </p>
            </Card>
          )}
          <Card>
            <CardTitle title="지역별 1등 횟수" />
            <RegionBars regions={regions} />
            <p className="mt-3 text-xs text-zinc-500">지역을 누르면 그 지역 판매점 순위를 봅니다.</p>
          </Card>
        </div>
      </div>

      <StoreNote firstRound={FIRST_STORE_ROUND} lastRound={storeData.lastRound} />
      <AdSlot name="store-bottom" />
    </div>
  );
}
