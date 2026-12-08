/**
 * 복권 당첨금 세금 기준 (기타소득 원천징수).
 * 출처: 동행복권 당첨자 안내 https://www.dhlottery.co.kr/guide/wnrGuide (2026-12-08 확인)
 *   - 200만원 초과 ~ 3억 이하: 22% (소득세 20% + 지방소득세 2%)
 *   - 3억 원 초과분: 33% (소득세 30% + 지방소득세 3%)
 *   - 200만원 이하: 과세하지 않음 (2023년부터 과세최저한 200만원)
 * 세법이 바뀌면 이 파일만 고치면 된다.
 */
export interface TaxConfig {
  readonly taxFreeLimit: number;
  readonly highBracketThreshold: number;
  readonly incomeTaxRateLow: number;
  readonly incomeTaxRateHigh: number;
  readonly localTaxRatio: number;
  readonly deductTicketPrice: boolean;
  readonly ticketPrice: number;
}

export const TAX_CONFIG: TaxConfig = {
  /** 이 금액 이하 당첨금은 세금 없음 */
  taxFreeLimit: 2_000_000,
  /** 세율이 바뀌는 기준 금액 */
  highBracketThreshold: 300_000_000,
  /** 소득세율: 기준 이하 / 기준 초과분 */
  incomeTaxRateLow: 0.2,
  incomeTaxRateHigh: 0.3,
  /** 지방소득세 = 소득세의 10% */
  localTaxRatio: 0.1,
  /**
   * 당첨된 복권 구입비(1,000원)를 필요경비로 빼는지.
   * 법령 원문으로 확인하지 못해 확인 전까지 빼지 않는다(실수령액이 220~330원 적게 나오는 쪽).
   */
  deductTicketPrice: false,
  ticketPrice: 1_000,
};
