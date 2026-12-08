import { describe, expect, it } from "vitest";
import { isValidTicket } from "./lotto/simulator";
import { pickRandomNumbers } from "./random";

describe("pickRandomNumbers", () => {
  it("서로 다른 1~45 숫자 6개를 오름차순으로", () => {
    for (let i = 0; i < 200; i++) {
      const t = pickRandomNumbers();
      expect(isValidTicket(t)).toBe(true);
      expect([...t].sort((a, b) => a - b)).toEqual(t);
    }
  });
  it("난수원을 주입하면 결정적", () => {
    expect(pickRandomNumbers(6, () => 0)).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it("후보 풀 지정", () => {
    expect(pickRandomNumbers(2, () => 0, [7, 8, 9])).toEqual([7, 8]);
  });
});
