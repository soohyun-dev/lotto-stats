import { describe, expect, it } from "vitest";
import rawDraws from "@data/lotto.json";
import rawStores from "@data/stores.json";
import type { Draw } from "@/lib/lotto/types";
import { FIRST_STORE_ROUND, OTHER_REGION, validateStoreDataset } from "./normalize";
import type { StoreDataset } from "./types";

const stores = rawStores as unknown as StoreDataset;
const draws = rawDraws as Draw[];

/** 매주 수집한 실제 데이터 검증 (자동 갱신 작업이 커밋 전에 실행한다) */
describe("data/stores.json", () => {
  it("형식이 맞다", () => {
    expect(() => validateStoreDataset(stores)).not.toThrow();
  });

  it("당첨번호 데이터보다 앞서가지 않고, 공개 첫 회차부터 수집했다", () => {
    expect(stores.lastRound).toBeLessThanOrEqual(draws[draws.length - 1].round);
    expect(stores.wins[0]?.round).toBeGreaterThanOrEqual(FIRST_STORE_ROUND);
  });

  it("거의 모든 판매점의 시·도를 주소에서 정했다", () => {
    const unknown = stores.stores.filter((s) => s.region === OTHER_REGION).length;
    expect(unknown / stores.stores.length).toBeLessThan(0.01);
  });
});
