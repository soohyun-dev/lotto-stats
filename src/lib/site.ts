export const SITE_NAME = "로또 통계 연구소";
export const SITE_DESCRIPTION =
  "로또 6/45 회차별 당첨번호와 당첨금, 번호별 출현 통계, 내 번호로 1회부터 샀다면 얼마를 벌었을지 계산해 보는 시뮬레이터.";
function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  // Vercel 이 자동으로 넣어 주는 운영 도메인 (프로토콜 없음)
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl().replace(/\/$/, "");

export const FUN_DISCLAIMER = "재미용이며 당첨 확률과 무관합니다.";

export const NAV_ITEMS = [
  { href: "/simulator", label: "시뮬레이터" },
  { href: "/round", label: "최근 당첨번호" },
  { href: "/stats", label: "통계" },
  { href: "/ranking", label: "당첨금 순위" },
  { href: "/check", label: "1등 이력" },
  { href: "/dream", label: "꿈해몽" },
  { href: "/today", label: "오늘의 번호" },
  { href: "/generator", label: "조건 추천" },
  { href: "/tax", label: "실수령액" },
] as const;
