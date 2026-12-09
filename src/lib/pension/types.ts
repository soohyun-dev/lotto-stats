/** 연금복권720+ 한 회차. data/pension.json 의 원소 형식 */
export interface PensionDraw {
  round: number;
  /** 추첨일 YYYY-MM-DD (매주 목요일) */
  date: string;
  /** 1등 조 (1~5) */
  group: number;
  /** 1등 번호 6자리 (앞자리 0 포함) */
  number: string;
  /** 보너스 번호 6자리 (조 상관없음) */
  bonus: string;
  /** 1~7등, 보너스 순 당첨 매수. 아직 받지 못했으면 null */
  winners: PensionWinners | null;
}

export type PensionWinners = [number, number, number, number, number, number, number, number];

/** 동행복권 연금복권 회차 목록 응답의 한 줄 */
export interface RawPensionDraw {
  psltEpsd: number;
  /** YYYYMMDD */
  psltRflYmd: string;
  wnBndNo: string;
  wnRnkVl: string;
  bnsRnkVl: string;
}

/** 동행복권 연금복권 회차별 등수 응답의 한 줄 (wnRnk 8 = 보너스) */
export interface RawPensionRank {
  ltEpsd: number;
  wnRnk: number;
  wnTotalCnt: number;
}
