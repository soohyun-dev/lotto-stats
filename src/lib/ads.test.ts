import { describe, expect, it } from "vitest";
import { adsTxt } from "./ads";

describe("adsTxt", () => {
  it("게시자 ID 로 ads.txt 줄을 만든다", () => {
    expect(adsTxt("ca-pub-1234567890123456")).toBe("google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n");
  });
  it("ID 가 없으면 null", () => expect(adsTxt(null)).toBeNull());
});
