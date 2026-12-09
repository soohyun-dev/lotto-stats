/**
 * 연금복권720+ 당첨 데이터 수집.
 *   npm run fetch:pension   전체 당첨번호를 받아(한 번 호출) data/pension.json 을 갱신하고,
 *                           당첨 매수를 아직 받지 않은 회차의 등수 정보를 받는다(회차당 1번, 2초 간격).
 *   npm run fetch:pension -- --from-file <응답.json>   저장해 둔 회차 목록 응답으로 번호만 갱신(네트워크 없이)
 * 등수 정보는 받는 대로 중간 저장하므로 실패해도 다시 실행하면 이어 받는다. 실패하면 exit code 1.
 */
import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fetchPensionDraws, fetchPensionRanks, sleep } from "./lib/dhlottery";
import { mergePensionDraws, normalizePensionWinners, validatePensionDataset } from "../src/lib/pension/validate";
import type { PensionDraw, RawPensionDraw } from "../src/lib/pension/types";

const DATA_FILE = path.resolve(__dirname, "../data/pension.json");
const DELAY_MS = 2000;
const SAVE_EVERY = 20;

async function readExisting(): Promise<PensionDraw[]> {
  try {
    const draws = JSON.parse(await readFile(DATA_FILE, "utf8")) as PensionDraw[];
    validatePensionDataset(draws);
    return draws;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

async function writeData(draws: PensionDraw[]) {
  validatePensionDataset(draws);
  const body = "[\n" + draws.map((d) => "  " + JSON.stringify(d)).join(",\n") + "\n]\n";
  const tmp = DATA_FILE + ".tmp";
  await writeFile(tmp, body);
  await rename(tmp, DATA_FILE);
}

async function loadList(fromFile: string | undefined): Promise<RawPensionDraw[]> {
  if (!fromFile) return fetchPensionDraws();
  const body = JSON.parse(await readFile(fromFile, "utf8")) as { data?: { result?: RawPensionDraw[] } };
  if (!Array.isArray(body.data?.result)) throw new Error(`${fromFile} 에 data.result 배열이 없음`);
  return body.data.result;
}

async function main() {
  const fileFlag = process.argv.indexOf("--from-file");
  const fromFile = fileFlag >= 0 ? process.argv[fileFlag + 1] : undefined;

  let draws = mergePensionDraws(await readExisting(), await loadList(fromFile));
  await writeData(draws);
  console.log(`당첨번호: 1회 ~ ${draws.length}회`);
  if (fromFile) return;

  const missing = draws.filter((d) => d.winners === null).map((d) => d.round);
  console.log(`등수 정보 받을 회차: ${missing.length}개`);
  let unsaved = 0;
  try {
    for (const [i, round] of missing.entries()) {
      await sleep(DELAY_MS);
      const winners = normalizePensionWinners(round, await fetchPensionRanks(round));
      draws = draws.map((d) => (d.round === round ? { ...d, winners } : d));
      if (++unsaved >= SAVE_EVERY) {
        await writeData(draws);
        unsaved = 0;
        console.log(`  ${round}회까지 저장 (${i + 1}/${missing.length})`);
      }
    }
  } finally {
    if (unsaved) await writeData(draws);
  }
  console.log(`저장 완료 → ${DATA_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
