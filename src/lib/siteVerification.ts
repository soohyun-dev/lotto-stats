/**
 * 검색엔진 사이트 소유 확인 코드 (HTML 태그 방식). 값만 환경 변수로 넣는다.
 *   NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION  구글 서치콘솔 → <meta name="google-site-verification">
 *   NEXT_PUBLIC_NAVER_SITE_VERIFICATION   네이버 서치어드바이저 → <meta name="naver-site-verification">
 *   NEXT_PUBLIC_BING_SITE_VERIFICATION    빙 웹마스터 도구 → <meta name="msvalidate.01">
 */
const read = (value: string | undefined) => value?.trim() || undefined;

export const GOOGLE_SITE_VERIFICATION = read(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION);
export const NAVER_SITE_VERIFICATION = read(process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION);
export const BING_SITE_VERIFICATION = read(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION);

/** 값이 있는 것만 남긴 meta name → content */
export function verificationMetaTags(): Record<string, string> {
  const tags: Record<string, string | undefined> = {
    "naver-site-verification": NAVER_SITE_VERIFICATION,
    "msvalidate.01": BING_SITE_VERIFICATION,
  };
  return Object.fromEntries(Object.entries(tags).filter((entry): entry is [string, string] => Boolean(entry[1])));
}
