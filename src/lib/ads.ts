/**
 * 광고(Google AdSense) 설정. 모두 환경 변수로 켜고 끈다.
 *   NEXT_PUBLIC_ADSENSE_CLIENT  게시자 ID (ca-pub-로 시작). 있으면 사이트 확인 메타 태그·광고 스크립트·ads.txt 가 켜진다
 *   NEXT_PUBLIC_ADSENSE_SLOT    디스플레이 광고 단위 ID. 있으면 AdSlot 자리에 광고 단위를 넣는다
 *   NEXT_PUBLIC_ADS_ENABLED     "true" 일 때만 AdSlot 자리를 보여 준다 (기본 숨김)
 */
const ADSENSE_CLIENT_PATTERN = /^ca-pub-\d{10,20}$/;

function readClientId(): string | null {
  const value = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
  return value && ADSENSE_CLIENT_PATTERN.test(value) ? value : null;
}

export const ADSENSE_CLIENT = readClientId();
export const ADSENSE_SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT?.trim() || null;
export const ADS_ENABLED = process.env.NEXT_PUBLIC_ADS_ENABLED === "true";

export const ADSENSE_SCRIPT_SRC = ADSENSE_CLIENT
  ? `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`
  : null;

/** ads.txt 한 줄. Google 의 인증 기관 ID 는 고정값 */
const GOOGLE_CERTIFICATION_ID = "f08c47fec0942fa0";

export function adsTxt(client: string | null = ADSENSE_CLIENT): string | null {
  if (!client) return null;
  return `google.com, ${client.replace(/^ca-/, "")}, DIRECT, ${GOOGLE_CERTIFICATION_ID}\n`;
}
