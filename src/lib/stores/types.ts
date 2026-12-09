/** 동행복권 1등 판매점 응답의 한 줄(사용하는 필드만) */
export interface RawStoreWin {
  draw: number;
  ltShpId: string;
  shpNm: string;
  /** 도로명 주소. 오래된(주로 폐점) 판매점은 비어 있다 */
  rdnm: string | null;
  /** 상세 주소 */
  daddr: string | null;
  /** 지번 주소(당첨 당시 주소). 도로명 주소가 없을 때 쓴다 */
  befAddr: string | null;
  /** Q 자동, M 수동, S 반자동(이름은 atmtPsvYnTxt) */
  atmtPsvYn: string | null;
  atmtPsvYnTxt: string | null;
  status: string | null;
  shpLat: number | null;
  shpLot: number | null;
}

export type PickMethod = "auto" | "manual" | "semi";

export interface Store {
  id: string;
  name: string;
  /** 현재 주소 */
  address: string;
  /** 시·도 (예: 서울, 경기, 광주·전남). 주소에서 정한다 */
  region: string;
  /** 폐점한 판매점 */
  closed: boolean;
  /** 위도·경도. 없으면 null */
  lat: number | null;
  lng: number | null;
}

/** 한 회차 1등 한 장. 같은 판매점·회차에서 여러 장이 나오면 여러 줄 */
export interface StoreWin {
  round: number;
  storeId: string;
  /** 자동·수동·반자동. 알 수 없으면 null */
  method: PickMethod | null;
}

/** data/stores.json 형식 */
export interface StoreDataset {
  /** 이 회차까지 수집함 */
  lastRound: number;
  stores: Store[];
  wins: StoreWin[];
}
