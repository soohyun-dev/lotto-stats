import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchAround, fetchLatest, NotJsonError, transport, type HttpResponse } from "./dhlottery";

const realGet = transport.get;
afterEach(() => {
  transport.get = realGet;
});

const respond = (body: string, contentType: string, status = 200) => {
  const f = vi.fn<(url: string) => Promise<HttpResponse>>(async () => ({ status, contentType, body }));
  transport.get = f;
  return f;
};

describe("dhlottery fetch", () => {
  it("HTML(대기열·차단 페이지) 응답이면 재시도 없이 NotJsonError", async () => {
    const f = respond("<html>대기 중입니다</html>", "text/html;charset=UTF-8");
    await expect(fetchLatest()).rejects.toBeInstanceOf(NotJsonError);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("data.list 가 없으면 실패", async () => {
    respond(JSON.stringify({ data: null }), "application/json");
    await expect(fetchAround(1)).rejects.toThrow(/data.list/);
  });

  it("최신 회차 응답에서 가장 큰 회차를 고른다", async () => {
    const list = [{ ltEpsd: 1252 }, { ltEpsd: 1253 }];
    respond(JSON.stringify({ data: { list } }), "application/json;charset=UTF-8");
    expect((await fetchLatest()).ltEpsd).toBe(1253);
  });

  it("요청 회차를 주소에 담는다", async () => {
    const f = respond(JSON.stringify({ data: { list: [] } }), "application/json");
    await fetchAround(600);
    expect(f.mock.calls[0][0]).toContain("srchDir=center&srchLtEpsd=600");
  });

  it("네트워크 오류는 재시도한다", async () => {
    let n = 0;
    transport.get = (async () => {
      if (++n < 2) throw new Error("연결 4000ms 초과");
      return { status: 200, contentType: "application/json", body: JSON.stringify({ data: { list: [{ ltEpsd: 7 }] } }) };
    }) as typeof transport.get;
    expect((await fetchLatest()).ltEpsd).toBe(7);
    expect(n).toBe(2);
  });
});
