import { describe, expect, it } from "vitest";
import { chineseZodiac, isValidBirthDate, todayFortune, todayKst, westernZodiac } from "./fortune";
import { isValidTicket } from "./lotto/simulator";

describe("띠", () => {
  it("연도별", () => {
    expect(chineseZodiac(1990)).toBe("말띠");
    expect(chineseZodiac(1995)).toBe("돼지띠");
    expect(chineseZodiac(2000)).toBe("용띠");
    expect(chineseZodiac(2026)).toBe("말띠");
  });
});

describe("별자리 경계", () => {
  it.each([
    [1, 1, "염소자리"], [1, 19, "염소자리"], [1, 20, "물병자리"], [2, 18, "물병자리"], [2, 19, "물고기자리"],
    [3, 21, "양자리"], [7, 23, "사자자리"], [8, 22, "사자자리"], [12, 24, "사수자리"], [12, 25, "염소자리"], [12, 31, "염소자리"],
  ])("%i월 %i일 → %s", (m, d, sign) => expect(westernZodiac(m, d)).toBe(sign));
});

describe("todayKst", () => {
  it("UTC 15시 이후는 한국 날짜로 다음 날", () => {
    expect(todayKst(new Date("2026-12-08T14:59:59Z"))).toBe("2026-12-08");
    expect(todayKst(new Date("2026-12-08T15:00:00Z"))).toBe("2026-12-09");
  });
});

describe("todayFortune", () => {
  const input = { birthDate: "1990-05-15", mbti: "INFP" } as const;
  it("같은 날 같은 입력 → 같은 번호", () => {
    expect(todayFortune("2026-12-08", input)).toEqual(todayFortune("2026-12-08", input));
  });
  it("날짜나 입력이 바뀌면 번호가 바뀐다", () => {
    const base = todayFortune("2026-12-08", input).numbers;
    expect(todayFortune("2026-12-09", input).numbers).not.toEqual(base);
    expect(todayFortune("2026-12-08", { ...input, mbti: "ESTJ" }).numbers).not.toEqual(base);
  });
  it("결과 형식", () => {
    const f = todayFortune("2026-12-08", input);
    expect(f).toMatchObject({ chineseZodiac: "말띠", westernZodiac: "황소자리" });
    expect(isValidTicket(f.numbers)).toBe(true);
  });
  it("생년월일 검증", () => {
    expect(isValidBirthDate("1990-05-15")).toBe(true);
    expect(isValidBirthDate("1990-02-30")).toBe(false);
    expect(isValidBirthDate("19900515")).toBe(false);
  });
});
