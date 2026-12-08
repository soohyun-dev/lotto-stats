import { describe, expect, it } from "vitest";
import { TAX_CONFIG } from "@/config/tax";
import { calculatePrizeTax } from "./tax";

describe("calculatePrizeTax", () => {
  it("200만원 이하는 세금 없음 (경계 포함)", () => {
    expect(calculatePrizeTax(5_000)).toMatchObject({ totalTax: 0, netAmount: 5_000 });
    expect(calculatePrizeTax(2_000_000)).toMatchObject({ totalTax: 0, netAmount: 2_000_000 });
  });
  it("200만원 초과 ~ 3억: 22%", () => {
    expect(calculatePrizeTax(5_000_000)).toMatchObject({
      incomeTax: 1_000_000, localTax: 100_000, totalTax: 1_100_000, netAmount: 3_900_000,
    });
    expect(calculatePrizeTax(2_000_001).totalTax).toBe(440_000); // 200만 1원 전체에 22% (원 미만 절사)
  });
  it("정확히 3억", () => {
    expect(calculatePrizeTax(300_000_000)).toMatchObject({ incomeTax: 60_000_000, localTax: 6_000_000, netAmount: 234_000_000 });
  });
  it("20억: 3억까지 22%, 초과분 33% → 실수령 13억 7,300만원", () => {
    const r = calculatePrizeTax(2_000_000_000);
    expect(r.incomeTax).toBe(60_000_000 + 510_000_000);
    expect(r.localTax).toBe(57_000_000);
    expect(r.netAmount).toBe(1_373_000_000);
    expect(r.effectiveRate).toBeCloseTo(0.3135);
  });
  it("실제 1253회 1등 1,681,434,985원", () => {
    // 소득세 = 3억×20% + 1,381,434,985×30% = 60,000,000 + 414,430,495.5 → 474,430,495
    const r = calculatePrizeTax(1_681_434_985);
    expect(r.incomeTax).toBe(474_430_495);
    expect(r.localTax).toBe(47_443_049);
    expect(r.netAmount).toBe(1_681_434_985 - 474_430_495 - 47_443_049);
  });
  it("구입비 공제 설정을 켜면 1,000원을 빼고 계산", () => {
    const r = calculatePrizeTax(5_000_000, { ...TAX_CONFIG, deductTicketPrice: true });
    expect(r.taxableAmount).toBe(4_999_000);
    expect(r.totalTax).toBe(999_800 + 99_980);
  });
  it("음수·소수 입력 방어", () => {
    expect(calculatePrizeTax(-5).netAmount).toBe(0);
    expect(calculatePrizeTax(5_000_000.9).prize).toBe(5_000_000);
  });
});
