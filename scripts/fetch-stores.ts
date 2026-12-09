/**
 * 로또 1등 당첨 판매점 수집.
 *   npm run fetch:stores   data/stores.json 의 마지막 회차 다음부터 data/lotto.json 의 최신 회차까지 받는다.
 *                          파일이 없으면 공개 첫 회차(262회)부터 전부 받는다(약 1,000회, 20분 안팎).
 * 중간에 실패해도 그때까지 받은 회차는 저장하므로 다시 실행하면 이어서 받는다. 실패하면 exit code 1.
 */
import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fetchFirstPrizeStores, sleep } from "./lib/dhlottery";
import { FIRST_STORE_ROUND, OTHER_REGION, mergeStoreRounds, validateStoreDataset } from "../src/lib/stores/normalize";
import type { RawStoreWin, StoreDataset } from "../src/lib/stores/types";
import type { Draw } from "../src/lib/lotto/types";

const STORE_FILE = path.resolve(__dirname, "../data/stores.json");
const LOTTO_FILE = path.resolve(__dirname, "../data/lotto.json");
const DELAY_MS = 1000;
/** 이만큼 받을 때마다 중간 저장 */
const SAVE_EVERY = 50;

async function readStores(): Promise<StoreDataset> {
  try {
    const data = JSON.parse(await readFile(STORE_FILE, "utf8")) as StoreDataset;
    validateStoreDataset(data);
    return data;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return { lastRound: FIRST_STORE_ROUND - 1, stores: [], wins: [] };
    throw err;
  }
}

async function writeStores(data: StoreDataset) {
  validateStoreDataset(data);
  // 한 줄에 한 항목: diff 가 읽기 쉽다
  const lines = (items: unknown[]) => items.map((x) => "    " + JSON.stringify(x)).join(",\n");
  const body = `{\n  "lastRound": ${data.lastRound},\n  "stores": [\n${lines(data.stores)}\n  ],\n  "wins": [\n${lines(data.wins)}\n  ]\n}\n`;
  const tmp = STORE_FILE + ".tmp";
  await writeFile(tmp, body);
  await rename(tmp, STORE_FILE);
}

async function main() {
  const draws = JSON.parse(await readFile(LOTTO_FILE, "utf8")) as Draw[];
  const winnersByRound = new Map(draws.map((d) => [d.round, d.winners[0]]));
  const latestRound = draws[draws.length - 1].round;
  let data = await readStores();
  const from = data.lastRound + 1;
  if (from > latestRound) {
    console.log(`새로 받을 회차 없음 (${data.lastRound}회까지 수집됨)`);
    return;
  }
  console.log(`${from}회 ~ ${latestRound}회 1등 판매점 수집`);

  let pending = new Map<number, RawStoreWin[]>();
  const flush = async () => {
    if (!pending.size) return;
    data = mergeStoreRounds(data, pending);
    await writeStores(data);
    pending = new Map();
  };

  try {
    for (let round = from; round <= latestRound; round++) {
      if (round > from) await sleep(DELAY_MS);
      const list = await fetchFirstPrizeStores(round);
      const winners = winnersByRound.get(round);
      // 1등 당첨자 수와 판매점 줄 수가 다르면 기록만 남긴다(인터넷 구매 등 표시 방식 차이가 있을 수 있음)
      if (winners !== undefined && winners !== list.length) {
        console.warn(`  ${round}회: 1등 ${winners}명, 판매점 ${list.length}줄`);
      }
      pending.set(round, list);
      if (pending.size >= SAVE_EVERY) {
        await flush();
        console.log(`  ${round}회까지 저장 (판매점 ${data.stores.length}곳, 1등 ${data.wins.length}장)`);
      }
    }
  } finally {
    await flush();
  }
  const unknownRegion = data.stores.filter((s) => s.region === OTHER_REGION);
  if (unknownRegion.length) {
    console.warn(`시·도를 정하지 못한 판매점 ${unknownRegion.length}곳 (예: ${unknownRegion.slice(0, 3).map((s) => s.address).join(" / ")})`);
  }
  console.log(`저장 완료: ${data.lastRound}회까지, 판매점 ${data.stores.length}곳, 1등 ${data.wins.length}장 → ${STORE_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
