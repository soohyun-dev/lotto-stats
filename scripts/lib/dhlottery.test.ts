import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchAround, fetchLatest, NotJsonError } from "./dhlottery";

afterEach(() => vi.unstubAllGlobals());

const respond = (body: string, contentType: string, status = 200) =>
  vi.fn(async () => new Response(body, { status, headers: { "content-type": contentType } }));

describe("dhlottery fetch", () => {
  it("HTML(대기열·차단 페이지) 응답이면 재시도 없이 NotJsonError", async () => {
    const f = respond("<html>대기 중입니다</html>", "text/html;charset=UTF-8");
    vi.stubGlobal("fetch", f);
    await expect(fetchLatest()).rejects.toBeInstanceOf(NotJsonError);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("data.list 가 없으면 실패", async () => {
    vi.stubGlobal("fetch", respond(JSON.stringify({ data: null }), "application/json"));
    await expect(fetchAround(1)).rejects.toThrow(/data.list/);
  });

  it("최신 회차 응답에서 가장 큰 회차를 고른다", async () => {
    const list = [{ ltEpsd: 1252 }, { ltEpsd: 1253 }];
    vi.stubGlobal("fetch", respond(JSON.stringify({ data: { list } }), "application/json;charset=UTF-8"));
    expect((await fetchLatest()).ltEpsd).toBe(1253);
  });

  it("Referer 헤더를 보낸다", async () => {
    const f = respond(JSON.stringify({ data: { list: [] } }), "application/json");
    vi.stubGlobal("fetch", f);
    await fetchAround(600);
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain("srchLtEpsd=600");
    expect((init.headers as Record<string, string>).Referer).toBe("https://www.dhlottery.co.kr/lt645/result");
  });
});
