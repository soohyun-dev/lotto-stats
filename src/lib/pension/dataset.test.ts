import { describe, expect, it } from "vitest";
import realData from "../../../data/pension.json";
import type { PensionDraw } from "./types";
import { validatePensionDataset } from "./validate";

/** 매주 수집한 실제 데이터 검증 (자동 갱신 작업이 커밋 전에 실행한다) */
describe("data/pension.json", () => {
  const draws = realData as PensionDraw[];

  it("형식이 맞고 1회부터 빈틈없이 이어진다", () => {
    expect(() => validatePensionDataset(draws)).not.toThrow();
  });

  it("추첨은 매주 목요일", () => {
    const notThursday = draws.filter((d) => new Date(`${d.date}T00:00:00Z`).getUTCDay() !== 4);
    expect(notThursday.map((d) => d.round)).toEqual([]);
  });
});
