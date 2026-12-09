import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DREAM_CATEGORIES, DREAMS } from "@/data/dreams";
import { categoryIconPath, dreamIconPath, dreamNumbers, dreamsByCategory, findDream, relatedDreams } from "./dreams";
import { isValidTicket } from "./lotto/simulator";

describe("꿈 데이터", () => {
  it("30~50개", () => {
    expect(DREAMS.length).toBeGreaterThanOrEqual(30);
    expect(DREAMS.length).toBeLessThanOrEqual(50);
  });
  it("slug 는 고유하고 주소에 쓸 수 있는 형식", () => {
    expect(new Set(DREAMS.map((d) => d.slug)).size).toBe(DREAMS.length);
    for (const d of DREAMS) expect(d.slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });
  it("이름도 고유", () => expect(new Set(DREAMS.map((d) => d.name)).size).toBe(DREAMS.length));
  it("해몽은 3~5줄이고 문장이 서로 겹치지 않는다", () => {
    const lines = DREAMS.flatMap((d) => d.interpretation);
    for (const d of DREAMS) {
      expect(d.interpretation.length).toBeGreaterThanOrEqual(3);
      expect(d.interpretation.length).toBeLessThanOrEqual(5);
    }
    expect(new Set(lines).size).toBe(lines.length);
  });
  it("모든 분류에 꿈이 있다", () => {
    for (const c of DREAM_CATEGORIES) expect(DREAMS.some((d) => d.category === c.key)).toBe(true);
  });
});

describe("dreams 모듈", () => {
  const pig = findDream("pig")!;
  it("꿈 번호는 유효하고 항상 같다", () => {
    expect(isValidTicket(dreamNumbers(pig))).toBe(true);
    expect(dreamNumbers(pig)).toEqual(dreamNumbers(findDream("pig")!));
  });
  it("꿈마다 번호가 다르다(대부분)", () => {
    const codes = new Set(DREAMS.map((d) => dreamNumbers(d).join("-")));
    expect(codes.size).toBe(DREAMS.length);
  });
  it("분류별 묶음과 관련 꿈", () => {
    expect(dreamsByCategory().reduce((n, c) => n + c.dreams.length, 0)).toBe(DREAMS.length);
    const related = relatedDreams(pig);
    expect(related.every((d) => d.category === "animal" && d.slug !== "pig")).toBe(true);
  });
  it("없는 꿈", () => expect(findDream("nope")).toBeUndefined());
});

describe("꿈 아이콘", () => {
  it("모든 꿈과 분류에 아이콘 파일이 있다", () => {
    const missing = [
      ...DREAMS.map((d) => dreamIconPath(d.slug)),
      ...DREAM_CATEGORIES.map((c) => categoryIconPath(c.key)),
    ].filter((p) => !existsSync(path.join(process.cwd(), "public", p)));
    expect(missing).toEqual([]);
  });
});
