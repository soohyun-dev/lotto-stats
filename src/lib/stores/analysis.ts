import { isOnlineStore } from "./normalize";
import type { PickMethod, Store, StoreDataset } from "./types";

export type MethodCounts = Record<PickMethod, number>;

const emptyMethods = (): MethodCounts => ({ auto: 0, manual: 0, semi: 0 });

export interface StoreRecord {
  store: Store;
  /** 1등 장수 */
  wins: number;
  /** 1등이 나온 회차 (최근 순, 같은 회차는 한 번) */
  rounds: number[];
  methods: MethodCounts;
}

function storeIndex(data: StoreDataset): Map<string, Store> {
  return new Map(data.stores.map((s) => [s.id, s]));
}

/** 판매점별 1등 기록. 1등 장수 → 최근 1등 회차 순. 인터넷 판매는 실제 판매점이 아니라 뺀다(onlineRecord 로 따로) */
export function storeRecords(data: StoreDataset, region?: string): StoreRecord[] {
  const stores = storeIndex(data);
  const records = new Map<string, StoreRecord>();
  for (const win of data.wins) {
    const store = stores.get(win.storeId);
    if (!store || isOnlineStore(store) || (region && store.region !== region)) continue;
    let record = records.get(store.id);
    if (!record) {
      record = { store, wins: 0, rounds: [], methods: emptyMethods() };
      records.set(store.id, record);
    }
    record.wins++;
    if (record.rounds[0] !== win.round) record.rounds.unshift(win.round);
    if (win.method) record.methods[win.method]++;
  }
  return [...records.values()].sort((a, b) => b.wins - a.wins || b.rounds[0] - a.rounds[0]);
}

/** 인터넷(동행복권 홈페이지) 구매 1등 기록. 없으면 null */
export function onlineRecord(data: StoreDataset): StoreRecord | null {
  const online = data.stores.filter(isOnlineStore).map((s) => s.id);
  if (!online.length) return null;
  const wins = data.wins.filter((w) => online.includes(w.storeId));
  if (!wins.length) return null;
  const store = data.stores.find((s) => s.id === online[0])!;
  const rounds = [...new Set(wins.map((w) => w.round))].sort((a, b) => b - a);
  const methods = emptyMethods();
  for (const w of wins) if (w.method) methods[w.method]++;
  return { store, wins: wins.length, rounds, methods };
}

export interface RankedStore extends StoreRecord {
  /** 공동 순위(1, 1, 3 …) */
  rank: number;
}

/** 1등 장수 기준 공동 순위를 매겨 상위 limit 개 */
export function rankStores(records: StoreRecord[], limit: number): RankedStore[] {
  const ranked: RankedStore[] = [];
  for (const [i, record] of records.slice(0, limit).entries()) {
    const rank = i > 0 && records[i - 1].wins === record.wins ? ranked[i - 1].rank : i + 1;
    ranked.push({ ...record, rank });
  }
  return ranked;
}

export interface RegionSummary {
  region: string;
  /** 1등 장수 */
  wins: number;
  /** 1등을 낸 판매점 수 */
  stores: number;
}

/** 시·도별 1등 장수 (많은 순). 인터넷 판매는 지역이 아니라 뺀다 */
export function regionSummaries(data: StoreDataset): RegionSummary[] {
  const stores = storeIndex(data);
  const byRegion = new Map<string, { wins: number; stores: Set<string> }>();
  for (const win of data.wins) {
    const store = stores.get(win.storeId);
    if (!store || isOnlineStore(store)) continue;
    const region = store.region;
    const entry = byRegion.get(region) ?? { wins: 0, stores: new Set<string>() };
    entry.wins++;
    entry.stores.add(win.storeId);
    byRegion.set(region, entry);
  }
  return [...byRegion.entries()]
    .map(([region, entry]) => ({ region, wins: entry.wins, stores: entry.stores.size }))
    .sort((a, b) => b.wins - a.wins || a.region.localeCompare(b.region));
}

/** 자동·수동·반자동 1등 장수 (방식을 알 수 없는 당첨은 뺀다). region 을 주면 그 시·도만 */
export function methodCounts(data: StoreDataset, region?: string): MethodCounts {
  const stores = storeIndex(data);
  const counts = emptyMethods();
  for (const win of data.wins) {
    if (!win.method || (region && stores.get(win.storeId)?.region !== region)) continue;
    counts[win.method]++;
  }
  return counts;
}

export interface RoundStore {
  store: Store;
  /** 이 회차 이 판매점의 1등 장수 */
  count: number;
  methods: MethodCounts;
}

/** 한 회차의 1등 판매점. 같은 판매점은 묶는다 (응답 순서 유지) */
export function roundStores(data: StoreDataset, round: number): RoundStore[] {
  const stores = storeIndex(data);
  const byStore = new Map<string, RoundStore>();
  for (const win of data.wins) {
    if (win.round !== round) continue;
    const store = stores.get(win.storeId);
    if (!store) continue;
    const entry = byStore.get(store.id) ?? { store, count: 0, methods: emptyMethods() };
    entry.count++;
    if (win.method) entry.methods[win.method]++;
    byStore.set(store.id, entry);
  }
  return [...byStore.values()];
}

/** 카카오맵 링크(앱 키가 필요 없는 공개 링크 형식). 좌표가 없으면 주소 검색 */
export function mapLink(store: Store): string {
  if (store.lat !== null && store.lng !== null) {
    return `https://map.kakao.com/link/map/${encodeURIComponent(store.name)},${store.lat},${store.lng}`;
  }
  return `https://map.kakao.com/link/search/${encodeURIComponent(store.address)}`;
}
