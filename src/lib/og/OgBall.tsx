import { ballColor } from "@/lib/lotto/ballColor";

/** ImageResponse(satori) 용 공. Tailwind 대신 인라인 스타일만 쓴다. */
export function OgBall({ number, size = 84 }: { number: number; size?: number }) {
  const color = ballColor(number);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size,
        background: color.background,
        color: color.text,
        fontSize: size * 0.45,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {number}
    </div>
  );
}
