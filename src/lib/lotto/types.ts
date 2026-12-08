/** 한 회차의 추첨 결과. data/lotto.json 의 원소 형식. */
export interface Draw {
  /** 회차 */
  round: number;
  /** 추첨일 YYYY-MM-DD */
  date: string;
  /** 당첨번호 6개 (오름차순) */
  numbers: [number, number, number, number, number, number];
  /** 보너스 번호 */
  bonus: number;
  /** 1~5등 당첨자 수 */
  winners: [number, number, number, number, number];
  /** 1~5등 1인당 당첨금(원) */
  prizes: [number, number, number, number, number];
  /** 총 판매금액(원) */
  totalSales: number;
}

/** 동행복권 내부 JSON 의 회차 원소(사용하는 필드만) */
export interface RawDraw {
  ltEpsd: number;
  ltRflYmd: string;
  tm1WnNo: number;
  tm2WnNo: number;
  tm3WnNo: number;
  tm4WnNo: number;
  tm5WnNo: number;
  tm6WnNo: number;
  bnsWnNo: number;
  rnk1WnNope: number;
  rnk2WnNope: number;
  rnk3WnNope: number;
  rnk4WnNope: number;
  rnk5WnNope: number;
  rnk1WnAmt: number;
  rnk2WnAmt: number;
  rnk3WnAmt: number;
  rnk4WnAmt: number;
  rnk5WnAmt: number;
  wholEpsdSumNtslAmt: number;
}
