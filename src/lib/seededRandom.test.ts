import { describe, expect, it } from "vitest";
import { pickRandomNumbers } from "./random";
import { hashString, seededRandom } from "./seededRandom";

describe("seededRandom", () => {
  it("같은 시드 → 같은 수열", () => {
    const a = seededRandom("pig");
    const b = seededRandom("pig");
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
  it("다른 시드 → 다른 수열", () => expect(seededRandom("pig")()).not.toBe(seededRandom("dragon")()));
  it("0 이상 1 미만", () => {
    const r = seededRandom("range");
    for (let i = 0; i < 1000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
  it("번호 뽑기와 결합하면 결정적", () => {
    expect(pickRandomNumbers(6, seededRandom("pig"))).toEqual(pickRandomNumbers(6, seededRandom("pig")));
  });
  it("hashString 은 부호 없는 32비트", () => {
    expect(hashString("")).toBe(0x811c9dc5);
    expect(Number.isInteger(hashString("로또"))).toBe(true);
  });
});
