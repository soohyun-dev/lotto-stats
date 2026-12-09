import https from "node:https";
import type { RawDraw } from "../../src/lib/lotto/types";
import type { RawStoreWin } from "../../src/lib/stores/types";
import type { RawPensionDraw, RawPensionRank } from "../../src/lib/pension/types";

const BASE = "https://www.dhlottery.co.kr/lt645";
const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
  Referer: "https://www.dhlottery.co.kr/lt645/result",
  Accept: "application/json, text/javascript, */*; q=0.01",
  "X-Requested-With": "XMLHttpRequest",
  Connection: "keep-alive",
};

/** JSON 이 아닌 응답(대기열·차단 페이지 등). 재시도하지 않고 즉시 실패시킨다. */
export class NotJsonError extends Error {
  constructor(url: string, contentType: string | null, snippet: string) {
    super(`JSON 이 아닌 응답 (${contentType ?? "content-type 없음"}): ${url}\n${snippet}`);
    this.name = "NotJsonError";
  }
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface HttpResponse {
  status: number;
  contentType: string | null;
  body: string;
}

const agent = new https.Agent({ keepAlive: true, maxSockets: 1 });

/**
 * node:https 로 GET. 연결 단계가 connectTimeoutMs 안에 끝나지 않으면 소켓을 버리고 실패시킨다.
 * (내장 fetch 는 멈춘 연결 시도를 붙잡고 있어 재시도가 의미 없어지는 문제가 있었다)
 */
function httpsGet(url: string, connectTimeoutMs: number, totalTimeoutMs: number): Promise<HttpResponse> {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: HEADERS, agent }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => chunks.push(c));
      res.on("end", () => {
        clearTimeout(total);
        resolve({
          status: res.statusCode ?? 0,
          contentType: (res.headers["content-type"] as string | undefined) ?? null,
          body: Buffer.concat(chunks).toString("utf8"),
        });
      });
      res.on("error", reject);
    });
    const fail = (msg: string) => {
      req.destroy(new Error(msg));
    };
    const total = setTimeout(() => fail(`응답 ${totalTimeoutMs}ms 초과`), totalTimeoutMs);
    req.on("socket", (socket) => {
      if (!socket.connecting) return; // keep-alive 로 재사용된 소켓
      const t = setTimeout(() => fail(`연결 ${connectTimeoutMs}ms 초과`), connectTimeoutMs);
      socket.once("connect", () => clearTimeout(t));
      socket.once("close", () => clearTimeout(t));
    });
    req.on("error", (err) => {
      clearTimeout(total);
      reject(err);
    });
  });
}

/** 테스트에서 바꿔 끼울 수 있게 transport 를 객체로 둔다 */
export const transport = { get: httpsGet };

/**
 * 동행복권 서버는 새 연결의 절반 정도가 연결 단계에서 응답이 없다(2026-12 확인, 성공 시 연결은 수십 ms).
 * 그래서 연결 타임아웃을 짧게 잡고 여러 번 재시도한다. 한 번 연결되면 keep-alive 로 재사용된다.
 * 네트워크 오류·5xx 는 재시도하고, JSON 이 아닌 응답은 재시도하지 않는다(차단 상태에서 호출을 늘리지 않기 위해).
 */
async function getJson(url: string, { retries = 15, connectTimeoutMs = 4000, totalTimeoutMs = 20000 } = {}): Promise<unknown> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await transport.get(url, connectTimeoutMs, totalTimeoutMs);
      if (res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (!res.contentType || !res.contentType.toLowerCase().includes("application/json")) {
        throw new NotJsonError(url, res.contentType, res.body.slice(0, 300));
      }
      if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
      return JSON.parse(res.body);
    } catch (err) {
      if (err instanceof NotJsonError) throw err;
      lastErr = err;
      const wait = Math.min(500 * attempt, 3000);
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

const STORE_URL = "https://www.dhlottery.co.kr/wnprchsplcsrch/selectLtWnShp.do";

/** 한 회차의 1등 당첨 판매점(1등 한 장당 한 줄). 1등이 없던 회차는 빈 목록 */
export async function fetchFirstPrizeStores(round: number): Promise<RawStoreWin[]> {
  const body = (await getJson(`${STORE_URL}?srchWnShpRnk=1&srchLtEpsd=${round}&srchShpLctn=`)) as {
    data?: { total?: unknown; list?: unknown };
  };
  const list = body?.data?.list;
  if (!Array.isArray(list)) throw new Error(`${round}회 판매점 응답에 data.list 배열이 없음`);
  if (typeof body.data?.total === "number" && body.data.total !== list.length) {
    // 한 번에 다 주지 않는(쪽 나눔) 응답이면 빠진 판매점이 생기므로 실패시킨다
    throw new Error(`${round}회 판매점 응답이 일부만 옴: ${list.length}/${body.data.total}`);
  }
  return list as RawStoreWin[];
}

const PENSION_BASE = "https://www.dhlottery.co.kr/pt720";

/** 연금복권720+ 1회~최신 전체 당첨번호 (한 번에 온다) */
export async function fetchPensionDraws(): Promise<RawPensionDraw[]> {
  const body = (await getJson(`${PENSION_BASE}/selectPstPt720WnList.do`)) as { data?: { result?: unknown } };
  const list = body?.data?.result;
  if (!Array.isArray(list)) throw new Error("연금복권 응답에 data.result 배열이 없음");
  return list as RawPensionDraw[];
}

/** 연금복권 한 회차의 등수별 당첨 매수 */
export async function fetchPensionRanks(round: number): Promise<RawPensionRank[]> {
  const body = (await getJson(`${PENSION_BASE}/selectPstPt720WnInfo.do?srchPsltEpsd=${round}`)) as { data?: { result?: unknown } };
  const list = body?.data?.result;
  if (!Array.isArray(list)) throw new Error(`연금복권 ${round}회 등수 응답에 data.result 배열이 없음`);
  return list as RawPensionRank[];
}
