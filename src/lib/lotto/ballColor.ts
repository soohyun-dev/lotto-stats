/** 번호 구간별 공 색상 (1~10 노랑, 11~20 파랑, 21~30 빨강, 31~40 회색, 41~45 초록) */
const BALL_COLORS = [
  { max: 10, background: "#fbc400", text: "#5c4500" },
  { max: 20, background: "#69c8f2", text: "#0b3d55" },
  { max: 30, background: "#ff7272", text: "#5c0b0b" },
  { max: 40, background: "#aaaaaa", text: "#262626" },
  { max: 45, background: "#b0d840", text: "#33450a" },
] as const;

export function ballColor(n: number) {
  return BALL_COLORS.find((c) => n <= c.max) ?? BALL_COLORS[BALL_COLORS.length - 1];
}
