import { TAX_CONFIG, type TaxConfig } from "@/config/tax";

export interface PrizeTax {
  prize: number;
  /** 세금 계산 대상 금액 (필요경비 차감 후) */
  taxableAmount: number;
  incomeTax: number;
  localTax: number;
  totalTax: number;
  netAmount: number;
  /** 실제 부담 세율 (총 세금 / 당첨금) */
  effectiveRate: number;
}

/** 당첨금(1인당, 원) → 세금과 실수령액. 원 미만은 버린다. */
export function calculatePrizeTax(prize: number, config: TaxConfig = TAX_CONFIG): PrizeTax {
  const won = Math.max(0, Math.floor(prize));
  if (won <= config.taxFreeLimit) {
    return { prize: won, taxableAmount: 0, incomeTax: 0, localTax: 0, totalTax: 0, netAmount: won, effectiveRate: 0 };
  }
  const taxableAmount = won - (config.deductTicketPrice ? config.ticketPrice : 0);
  const lowPart = Math.min(taxableAmount, config.highBracketThreshold);
  const highPart = Math.max(0, taxableAmount - config.highBracketThreshold);
  const incomeTax = Math.floor(lowPart * config.incomeTaxRateLow + highPart * config.incomeTaxRateHigh);
  const localTax = Math.floor(incomeTax * config.localTaxRatio);
  const totalTax = incomeTax + localTax;
  return {
    prize: won,
    taxableAmount,
    incomeTax,
    localTax,
    totalTax,
    netAmount: won - totalTax,
    effectiveRate: totalTax / won,
  };
}
