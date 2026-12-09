import { describe, expect, it } from "vitest";
import { mapLink, methodCounts, onlineRecord, rankStores, regionSummaries, roundStores, storeRecords } from "./analysis";
import type { Store, StoreDataset } from "./types";

function store(id: string, region: string, extra: Partial<Store> = {}): Store {
  return { id, name: `판매점${id}`, address: `${region} 어딘가 ${id}`, region, closed: false, lat: 37.5, lng: 127, ...extra };
}

const DATA: StoreDataset = {
  lastRound: 1253,
  stores: [store("a", "서울"), store("b", "서울"), store("c", "부산"), store("d", "경기", { lat: null, lng: null })],
  wins: [
    { round: 1000, storeId: "a", method: "auto" },
    { round: 1100, storeId: "b", method: "manual" },
    { round: 1200, storeId: "a", method: "manual" },
    { round: 1200, storeId: "a", method: "manual" },
    { round: 1250, storeId: "c", method: "auto" },
    { round: 1253, storeId: "b", method: "semi" },
    { round: 1253, storeId: "d", method: null },
  ],
};

describe("storeRecords", () => {
  it("1등 장수 → 최근 회차 순, 회차는 중복 없이 최근 순", () => {
    const records = storeRecords(DATA);
    expect(records.map((r) => [r.store.id, r.wins])).toEqual([["a", 3], ["b", 2], ["d", 1], ["c", 1]]);
    expect(records[0].rounds).toEqual([1200, 1000]);
    expect(records[0].methods).toEqual({ auto: 1, manual: 2, semi: 0 });
  });

  it("지역으로 거른다", () => {
    expect(storeRecords(DATA, "부산").map((r) => r.store.id)).toEqual(["c"]);
  });
});

describe("onlineRecord", () => {
  it("인터넷 판매는 순위에서 빼고 따로 센다", () => {
    const data: StoreDataset = {
      ...DATA,
      stores: [...DATA.stores, store("web", "인터넷", { lat: null, lng: null })],
      wins: [...DATA.wins, { round: 1253, storeId: "web", method: "auto" }, { round: 1253, storeId: "web", method: "manual" }],
    };
    expect(storeRecords(data).some((r) => r.store.id === "web")).toBe(false);
    expect(onlineRecord(data)).toMatchObject({ wins: 2, rounds: [1253] });
    expect(onlineRecord(DATA)).toBeNull();
  });
});

describe("rankStores", () => {
  it("같은 장수는 공동 순위", () => {
    expect(rankStores(storeRecords(DATA), 4).map((r) => r.rank)).toEqual([1, 2, 3, 3]);
    expect(rankStores(storeRecords(DATA), 2)).toHaveLength(2);
  });
});

describe("regionSummaries", () => {
  it("시·도별 1등 장수와 판매점 수", () => {
    expect(regionSummaries(DATA)).toEqual([
      { region: "서울", wins: 5, stores: 2 },
      { region: "경기", wins: 1, stores: 1 },
      { region: "부산", wins: 1, stores: 1 },
    ]);
  });
});

describe("methodCounts", () => {
  it("방식을 모르는 당첨은 뺀다", () => {
    expect(methodCounts(DATA)).toEqual({ auto: 2, manual: 3, semi: 1 });
    expect(methodCounts(DATA, "서울")).toEqual({ auto: 1, manual: 3, semi: 1 });
  });
});

describe("roundStores", () => {
  it("같은 판매점은 묶는다", () => {
    expect(roundStores(DATA, 1200)).toEqual([{ store: DATA.stores[0], count: 2, methods: { auto: 0, manual: 2, semi: 0 } }]);
    expect(roundStores(DATA, 1).length).toBe(0);
  });
});

describe("mapLink", () => {
  it("좌표가 있으면 위치, 없으면 주소 검색", () => {
    expect(mapLink(DATA.stores[0])).toBe("https://map.kakao.com/link/map/%ED%8C%90%EB%A7%A4%EC%A0%90a,37.5,127");
    expect(mapLink(DATA.stores[3])).toMatch(/^https:\/\/map\.kakao\.com\/link\/search\//);
  });
});
