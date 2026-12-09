import rawStores from "@data/stores.json";
import type { StoreDataset } from "./types";

/** 서버(빌드)에서만 쓴다. 판매점 수천 곳이라 클라이언트로 보내지 않는다 */
export const storeData = rawStores as unknown as StoreDataset;
