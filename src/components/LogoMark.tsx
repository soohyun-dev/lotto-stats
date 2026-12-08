/**
 * 로고 마크: 오르는 그래프처럼 이어진 번호 공 세 개.
 * 색은 번호 공 색상(1~10 노랑, 11~20 파랑, 21~30 빨강)과 같다.
 */
export const LOGO_COLORS = {
  background: "#18181b",
  baseline: "#52525b",
  trend: "#ffffff",
  balls: ["#fbc400", "#69c8f2", "#ff7272"],
} as const;

const BALLS = [
  { cx: 19, cy: 41 },
  { cx: 32, cy: 31 },
  { cx: 45, cy: 21 },
] as const;

/** 정사각 64 viewBox SVG 문자열 (파비콘·OG 이미지에서 재사용) */
export function logoSvgMarkup(): string {
  const balls = BALLS.map((b, i) => `<circle cx="${b.cx}" cy="${b.cy}" r="7.5" fill="${LOGO_COLORS.balls[i]}"/>`).join("");
  const trend = BALLS.map((b) => `${b.cx},${b.cy}`).join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${LOGO_COLORS.background}"/><line x1="12" y1="51" x2="52" y2="51" stroke="${LOGO_COLORS.baseline}" stroke-width="3" stroke-linecap="round"/><polyline points="${trend}" fill="none" stroke="${LOGO_COLORS.trend}" stroke-opacity="0.55" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${balls}</svg>`;
}

export const logoDataUri = () => `data:image/svg+xml;base64,${Buffer.from(logoSvgMarkup()).toString("base64")}`;

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill={LOGO_COLORS.background} />
      <line x1="12" y1="51" x2="52" y2="51" stroke={LOGO_COLORS.baseline} strokeWidth="3" strokeLinecap="round" />
      <polyline
        points={BALLS.map((b) => `${b.cx},${b.cy}`).join(" ")}
        fill="none"
        stroke={LOGO_COLORS.trend}
        strokeOpacity="0.55"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {BALLS.map((b, i) => (
        <circle key={b.cx} cx={b.cx} cy={b.cy} r="7.5" fill={LOGO_COLORS.balls[i]} />
      ))}
    </svg>
  );
}
