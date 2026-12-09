import { describe, expect, it } from "vitest";
import { birthDays, birthYears, daysInMonth, EMPTY_BIRTH_DATE, toIsoBirthDate, updateBirthDate } from "./birthDate";

describe("birthDate", () => {
  it("윤년 2월은 29일", () => {
    expect(daysInMonth(2000, 2)).toBe(29);
    expect(daysInMonth(1900, 2)).toBe(28);
  });
  it("연도는 최근 순, 1920년까지", () => {
    const years = birthYears(2026);
    expect(years[0]).toBe(2026);
    expect(years.at(-1)).toBe(1920);
  });
  it("연·월 전에는 31일까지", () => expect(birthDays(EMPTY_BIRTH_DATE)).toHaveLength(31));
  it("2월로 바꾸면 30일은 비운다", () => {
    expect(updateBirthDate({ year: "1990", month: "1", day: "30" }, { month: "2" })).toEqual({ year: "1990", month: "2", day: "" });
    expect(updateBirthDate({ year: "1990", month: "1", day: "28" }, { month: "2" }).day).toBe("28");
  });
  it("세 칸이 모두 있어야 날짜", () => {
    expect(toIsoBirthDate({ year: "1990", month: "5", day: "3" })).toBe("1990-05-03");
    expect(toIsoBirthDate({ year: "1990", month: "", day: "3" })).toBeNull();
  });
});
