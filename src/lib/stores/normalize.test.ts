import { describe, expect, it } from "vitest";
import {
  FIRST_STORE_ROUND,
  ONLINE_REGION,
  OTHER_REGION,
  mergeStoreRounds,
  normalizeStore,
  pickMethod,
  regionOf,
  validateStoreDataset,
} from "./normalize";
import type { RawStoreWin, StoreDataset } from "./types";

function raw(overrides: Partial<RawStoreWin> = {}): RawStoreWin {
  return {
    draw: 1253,
    ltShpId: "11141769",
    shpNm: "일등명당로또방",
    rdnm: "서울 성북구 화랑로 61",
    daddr: " 1층 2호",
    befAddr: "서울 성북구 하월곡동  1-1",
    atmtPsvYn: "M",
    atmtPsvYnTxt: "수동",
    status: "정상",
    shpLat: 37.602643,
    shpLot: 127.03919,
    ...overrides,
  };
}

const EMPTY: StoreDataset = { lastRound: FIRST_STORE_ROUND - 1, stores: [], wins: [] };

describe("pickMethod", () => {
  it("이름을 먼저, 없으면 코드로", () => {
    expect(pickMethod({ atmtPsvYnTxt: "반자동", atmtPsvYn: null })).toBe("semi");
    expect(pickMethod({ atmtPsvYnTxt: null, atmtPsvYn: "Q" })).toBe("auto");
    expect(pickMethod({ atmtPsvYnTxt: "?", atmtPsvYn: "?" })).toBeNull();
  });
});

describe("normalizeStore", () => {
  it("공백 정리, 폐점 여부, 좌표", () => {
    expect(normalizeStore(raw({ status: "폐점" }))).toEqual({
      id: "11141769",
      name: "일등명당로또방",
      address: "서울 성북구 화랑로 61 1층 2호",
      region: "서울",
      closed: true,
      lat: 37.602643,
      lng: 127.03919,
    });
  });

  it("인터넷 판매는 지역 '인터넷', 좌표 없음", () => {
    expect(
      normalizeStore(raw({ shpNm: "인터넷 복권판매사이트", rdnm: "동행복권(dhlottery.co.kr)", daddr: null })),
    ).toMatchObject({ region: ONLINE_REGION, lat: null, lng: null });
  });

  it("범위를 벗어난 좌표는 버린다", () => {
    expect(normalizeStore(raw({ shpLat: 0, shpLot: null }))).toMatchObject({ lat: null, lng: null });
  });

  it("도로명 주소가 비어 있으면 지번(당첨 당시) 주소", () => {
    expect(
      normalizeStore(raw({ rdnm: "   ", daddr: "정훈오피스텔1층", befAddr: "부산 해운대구 좌동  998-7 1층" })),
    ).toMatchObject({ address: "부산 해운대구 좌동 998-7 1층", region: "부산" });
  });
});

describe("regionOf", () => {
  it("주소 첫 단어로 시·도, 광주·전남은 하나로", () => {
    expect(regionOf("서울특별시 중구")).toBe("서울");
    expect(regionOf("경상남도 창원시")).toBe("경남");
    expect(regionOf("전남광주 북구 북문대로 89")).toBe("광주·전남");
    expect(regionOf("광주 서구")).toBe("광주·전남");
    expect(regionOf("전남 순천시")).toBe("광주·전남");
    expect(regionOf("1층 가판")).toBe(OTHER_REGION);
  });
});

describe("mergeStoreRounds", () => {
  it("회차를 합치고 판매점 정보는 새 값으로", () => {
    const first = mergeStoreRounds(EMPTY, new Map([[1252, [raw({ draw: 1252, shpNm: "옛 이름" })]], [1253, []]]));
    const second = mergeStoreRounds(first, new Map([[1253, [raw(), raw({ atmtPsvYnTxt: "자동", atmtPsvYn: "Q" })]]]));
    expect(second.lastRound).toBe(1253);
    expect(second.stores).toHaveLength(1);
    expect(second.stores[0].name).toBe("일등명당로또방");
    expect(second.wins).toEqual([
      { round: 1252, storeId: "11141769", method: "manual" },
      { round: 1253, storeId: "11141769", method: "manual" },
      { round: 1253, storeId: "11141769", method: "auto" },
    ]);
    expect(() => validateStoreDataset(second)).not.toThrow();
  });

  it("같은 회차를 다시 받으면 바꿔 끼운다", () => {
    const once = mergeStoreRounds(EMPTY, new Map([[1253, [raw()]]]));
    const twice = mergeStoreRounds(once, new Map([[1253, [raw()]]]));
    expect(twice.wins).toHaveLength(1);
  });

  it("요청한 회차와 응답 회차가 다르면 실패", () => {
    expect(() => mergeStoreRounds(EMPTY, new Map([[1252, [raw()]]]))).toThrow("1252회 요청에 1253회 응답");
  });
});

describe("validateStoreDataset", () => {
  it("판매점 정보가 없는 당첨은 실패", () => {
    expect(() =>
      validateStoreDataset({ lastRound: 1253, stores: [], wins: [{ round: 1253, storeId: "x", method: null }] }),
    ).toThrow("판매점 정보 없음");
  });

  it("수집 범위 밖 회차는 실패", () => {
    const data = mergeStoreRounds(EMPTY, new Map([[1253, [raw()]]]));
    expect(() => validateStoreDataset({ ...data, lastRound: 1252 })).toThrow("수집 범위");
  });
});

describe("REGIONS", () => {
  it("주소에서 정하는 모든 시·도에 페이지 주소가 있다", async () => {
    const { REGIONS } = await import("./regions");
    const samples = ["서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종", "경기", "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주"];
    const names = new Set(REGIONS.map((r) => r.name));
    for (const s of samples) expect(names.has(regionOf(`${s} 어딘가`))).toBe(true);
  });
});
