import type { PickMethod, RawStoreWin, Store, StoreDataset, StoreWin } from "./types";

/** 동행복권이 1등 판매점을 공개하는 첫 회차 */
export const FIRST_STORE_ROUND = 262;

const METHOD_BY_LABEL: Record<string, PickMethod> = { 자동: "auto", 수동: "manual", 반자동: "semi" };
const METHOD_BY_CODE: Record<string, PickMethod> = { Q: "auto", M: "manual", S: "semi" };

export function pickMethod(raw: Pick<RawStoreWin, "atmtPsvYn" | "atmtPsvYnTxt">): PickMethod | null {
  return METHOD_BY_LABEL[raw.atmtPsvYnTxt?.trim() ?? ""] ?? METHOD_BY_CODE[raw.atmtPsvYn?.trim() ?? ""] ?? null;
}

const clean = (value: string | null | undefined) => (value ?? "").replace(/\s+/g, " ").trim();

function coordinate(value: number | null, min: number, max: number): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max ? value : null;
}

export const OTHER_REGION = "기타";
/** 동행복권 홈페이지에서 산 복권. 실제 판매점이 아니라 순위에서 빼고 따로 센다 */
export const ONLINE_REGION = "인터넷";

const ONLINE_PATTERN = /dhlottery\.co\.kr|인터넷 복권판매/;

export function isOnlineStore(store: Pick<Store, "region">): boolean {
  return store.region === ONLINE_REGION;
}

/**
 * 주소 첫 단어 → 시·도. 광주와 전남은 2026년 통합(주소 "전남광주")으로 지금 주소와 옛 주소가 섞여 있어 하나로 묶는다.
 */
const REGION_BY_PREFIX: [prefix: string, region: string][] = [
  ["서울", "서울"],
  ["부산", "부산"],
  ["대구", "대구"],
  ["인천", "인천"],
  ["전남광주", "광주·전남"],
  ["광주", "광주·전남"],
  ["전남", "광주·전남"],
  ["전라남도", "광주·전남"],
  ["대전", "대전"],
  ["울산", "울산"],
  ["세종", "세종"],
  ["경기", "경기"],
  ["강원", "강원"],
  ["충북", "충북"],
  ["충청북도", "충북"],
  ["충남", "충남"],
  ["충청남도", "충남"],
  ["전북", "전북"],
  ["전라북도", "전북"],
  ["경북", "경북"],
  ["경상북도", "경북"],
  ["경남", "경남"],
  ["경상남도", "경남"],
  ["제주", "제주"],
];

export function regionOf(address: string): string {
  const first = address.split(" ")[0] ?? "";
  return REGION_BY_PREFIX.find(([prefix]) => first.startsWith(prefix))?.[1] ?? OTHER_REGION;
}

/** 도로명 주소 + 상세 주소. 도로명 주소가 없으면 지번(당첨 당시) 주소 */
function storeAddress(raw: RawStoreWin): string {
  const road = clean(raw.rdnm);
  return road ? clean(`${road} ${raw.daddr ?? ""}`) : clean(raw.befAddr);
}

export function normalizeStore(raw: RawStoreWin): Store {
  const address = storeAddress(raw);
  const name = clean(raw.shpNm);
  const online = ONLINE_PATTERN.test(`${name} ${address}`);
  return {
    id: clean(raw.ltShpId),
    name,
    address,
    region: online ? ONLINE_REGION : regionOf(address),
    closed: clean(raw.status) === "폐점",
    // 인터넷 판매 좌표는 회사 위치라 쓰지 않는다. 우리나라 범위를 벗어난 좌표는 잘못된 값으로 본다
    lat: online ? null : coordinate(raw.shpLat, 33, 39),
    lng: online ? null : coordinate(raw.shpLot, 124, 132),
  };
}

export function normalizeStoreWin(raw: RawStoreWin): StoreWin {
  return { round: raw.draw, storeId: clean(raw.ltShpId), method: pickMethod(raw) };
}

export class StoreDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StoreDataError";
  }
}

/**
 * 판매점 데이터 검증. 회차 오름차순, 모든 당첨에 판매점 정보가 있고, 수집 범위 밖 회차가 없어야 한다.
 */
export function validateStoreDataset(data: StoreDataset): void {
  const ids = new Set<string>();
  for (const store of data.stores) {
    if (!store.id || !store.name) throw new StoreDataError(`판매점 id·이름 없음: ${JSON.stringify(store)}`);
    if (ids.has(store.id)) throw new StoreDataError(`판매점 id 중복: ${store.id}`);
    ids.add(store.id);
  }
  let previous = FIRST_STORE_ROUND;
  for (const win of data.wins) {
    if (win.round < previous) throw new StoreDataError(`회차 순서가 맞지 않음: ${win.round}회`);
    if (win.round > data.lastRound) throw new StoreDataError(`수집 범위(${data.lastRound}회) 밖 회차: ${win.round}회`);
    if (!ids.has(win.storeId)) throw new StoreDataError(`${win.round}회 판매점 정보 없음: ${win.storeId}`);
    previous = win.round;
  }
}

/**
 * 새로 받은 회차의 1등 판매점을 기존 데이터에 합친다. 판매점 정보(이름·주소·폐점 여부)는 새 값으로 바꾼다.
 * rounds 는 이번에 받은 회차 → 응답 목록. 당첨 판매점이 없는 회차(1등 0명)도 빈 목록으로 넣는다.
 */
export function mergeStoreRounds(data: StoreDataset, rounds: Map<number, RawStoreWin[]>): StoreDataset {
  const stores = new Map(data.stores.map((s) => [s.id, s]));
  const fetched = [...rounds.keys()].sort((a, b) => a - b);
  const wins = data.wins.filter((w) => !rounds.has(w.round));
  for (const round of fetched) {
    for (const raw of rounds.get(round)!) {
      if (raw.draw !== round) throw new StoreDataError(`${round}회 요청에 ${raw.draw}회 응답`);
      const store = normalizeStore(raw);
      stores.set(store.id, store);
      wins.push(normalizeStoreWin(raw));
    }
  }
  wins.sort((a, b) => a.round - b.round);
  return {
    lastRound: Math.max(data.lastRound, ...fetched),
    stores: [...stores.values()].sort((a, b) => a.id.localeCompare(b.id)),
    wins,
  };
}
