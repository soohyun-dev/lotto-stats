/** 라우트 파라미터 → 양의 정수. "007", "1.5", "abc" 는 null (정규 주소만 허용) */
export function parseRouteInt(value: string): number | null {
  return /^[1-9]\d*$/.test(value) ? Number(value) : null;
}
