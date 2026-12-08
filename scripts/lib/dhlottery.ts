import type { RawDraw } from "../../src/lib/lotto/types";

const BASE = "https://www.dhlottery.co.kr/lt645";
const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
  Referer: "https://www.dhlottery.co.kr/lt645/result",
  Accept: "application/json, text/javascript, */*; q=0.01",
  "X-Requested-With": "XMLHttpRequest",
};

/** JSON 이 아닌 응답(대기열·차단 페이지 등). 재시도하지 않고 즉시 실패시킨다. */
export class NotJsonError extends Error {
  constructor(url: string, contentType: string | null, snippet: string) {
    super(`JSON 이 아닌 응답 (${contentType ?? "content-type 없음"}): ${url}\n${snippet}`);
    this.name = "NotJsonError";
  }
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * 연결 타임아웃이 자주 나므로 네트워크 오류·5xx 는 재시도한다.
 * JSON 이 아닌 응답은 재시도하지 않는다(차단 상태에서 호출을 늘리지 않기 위해).
 */
async function getJson(url: string, { retries = 6, timeoutMs = 20000 } = {}): Promise<unknown> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(timeoutMs), redirect: "follow" });
      const ct = res.headers.get("content-type");
      if (res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (!ct || !ct.toLowerCase().includes("application/json")) {
        const text = await res.text();
        throw new NotJsonError(url, ct, text.slice(0, 300));
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (err instanceof NotJsonError) throw err;
      lastErr = err;
      const wait = Math.min(2000 * attempt, 10000);
      console.warn(`  요청 실패(${attempt}/${retries}): ${(err as Error).message} → ${wait / 1000}초 후 재시도`);
      await sleep(wait);
    }
  }
  throw new Error(`요청 ${retries}회 모두 실패: ${url}: ${(lastErr as Error)?.message}`);
}

function extractList(body: unknown): RawDraw[] {
  const list = (body as { data?: { list?: unknown } })?.data?.list;
  if (!Array.isArray(list)) throw new Error("응답에 data.list 배열이 없음");
  return list as RawDraw[];
}

/** 최신 회차 1개 */
export async function fetchLatest(): Promise<RawDraw> {
  const list = extractList(await getJson(`${BASE}/selectPstLt645Info.do`));
  if (list.length === 0) throw new Error("최신 회차 응답이 비어 있음");
  return list.reduce((a, b) => (b.ltEpsd > a.ltEpsd ? b : a));
}

/** 요청 회차 주변 약 10개 회차 */
export async function fetchAround(round: number): Promise<RawDraw[]> {
  return extractList(await getJson(`${BASE}/selectPstLt645InfoNew.do?srchDir=center&srchLtEpsd=${round}`));
}
