/**
 * 로또 6/45 당첨 데이터 수집.
 *   npm run fetch:full    1회~최신 전체를 받아 data/lotto.json 을 새로 만든다 (최초 1회)
 *   npm run fetch:update  기존 data/lotto.json 뒤에 새 회차만 붙인다 (매주)
 * 실패하면 파일을 건드리지 않고 exit code 1 로 끝난다.
 */
import { readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { fetchAround, fetchLatest, sleep } from "./lib/dhlottery";
import { appendDraws, normalizeRaw, validateDataset } from "../src/lib/lotto/validate";
import type { Draw } from "../src/lib/lotto/types";

const DATA_FILE = path.resolve(__dirname, "../data/lotto.json");
const DELAY_MS = 1000;

async function readExisting(): Promise<Draw[]> {
  const draws = JSON.parse(await readFile(DATA_FILE, "utf8")) as Draw[];
  validateDataset(draws);
  return draws;
}

async function writeData(draws: Draw[]) {
  // 한 회차당 한 줄: diff 가 읽기 쉽고 파일도 작다
  const body = "[\n" + draws.map((d) => "  " + JSON.stringify(d)).join(",\n") + "\n]\n";
  const tmp = DATA_FILE + ".tmp";
  await writeFile(tmp, body);
  await rename(tmp, DATA_FILE);
}

/** from..to 회차를 center 조회로 모은다. 한 번에 약 10회차씩 오므로 호출 수를 줄인다. */
async function collectRange(from: number, to: number): Promise<Draw[]> {
  const got = new Map<number, Draw>();
  let first = true;
  const missing = () => {
    for (let r = from; r <= to; r++) if (!got.has(r)) return r;
    return null;
  };
  let m: number | null;
  const tried = new Set<number>();
  while ((m = missing()) !== null) {
    // center 조회는 center-5 ~ center+4 를 돌려준다(확인함). 빠진 첫 회차부터 10개가 오도록 +5 를 중심으로 요청
    let center = Math.min(m + 5, to);
    if (tried.has(center)) center = m;
    if (tried.has(center)) throw new Error(`${m}회를 받을 수 없음`);
    tried.add(center);
    if (!first) await sleep(DELAY_MS);
    first = false;
    const list = await fetchAround(center);
    for (const raw of list) {
      if (raw.ltEpsd >= from && raw.ltEpsd <= to) got.set(raw.ltEpsd, normalizeRaw(raw));
    }
    console.log(`  center=${center} → ${list.map((x) => x.ltEpsd).join(",")} (누적 ${got.size}/${to - from + 1})`);
  }
  return [...got.values()].sort((a, b) => a.round - b.round);
}

async function main() {
  const mode = process.argv[2];
  if (mode !== "full" && mode !== "update") {
    console.error("사용법: fetch-lotto.ts full|update");
    process.exit(2);
  }

  const latestRaw = await fetchLatest();
  const latest = normalizeRaw(latestRaw);
  console.log(`최신 회차: ${latest.round}회 (${latest.date})`);

  if (mode === "full") {
    await sleep(DELAY_MS);
    const draws = await collectRange(1, latest.round);
    validateDataset(draws);
    await writeData(draws);
    console.log(`저장 완료: ${draws.length}회차 → ${DATA_FILE}`);
    return;
  }

  const existing = await readExisting();
  const last = existing[existing.length - 1].round;
  if (latest.round <= last) {
    console.log(`새 회차 없음 (보유 마지막 ${last}회)`);
    return;
  }
  let incoming: Draw[];
  if (latest.round === last + 1) {
    incoming = [latest];
  } else {
    await sleep(DELAY_MS);
    incoming = await collectRange(last + 1, latest.round);
  }
  const merged = appendDraws(existing, incoming);
  await writeData(merged);
  console.log(`추가 완료: ${incoming.map((d) => d.round).join(", ")}회 → 총 ${merged.length}회차`);
}

main().catch((err) => {
  console.error(`실패: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
