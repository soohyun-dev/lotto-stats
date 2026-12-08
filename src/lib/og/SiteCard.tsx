import { SITE_NAME } from "@/lib/site";
import { OgBall } from "./OgBall";

const COLORS = { background: "#18181b", muted: "#a1a1aa" };

interface SiteCardProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  numbers?: readonly number[];
  bonus?: number;
}

/** 사이트 공통 OG 카드: 제목 + (선택) 번호 공 */
export function SiteCard({ eyebrow = SITE_NAME, title, subtitle, numbers, bonus }: SiteCardProps) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background: COLORS.background,
        color: "white",
        fontFamily: "NotoSansKR",
      }}
    >
      <div style={{ fontSize: 36, color: COLORS.muted }}>{eyebrow}</div>
      <div style={{ fontSize: 72, marginTop: 16 }}>{title}</div>
      {subtitle && <div style={{ fontSize: 34, marginTop: 12, color: COLORS.muted }}>{subtitle}</div>}
      {numbers && (
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 44 }}>
          {numbers.map((n) => (
            <OgBall key={n} number={n} size={92} />
          ))}
          {bonus !== undefined && <div style={{ fontSize: 56, color: COLORS.muted, margin: "0 8px" }}>+</div>}
          {bonus !== undefined && <OgBall number={bonus} size={92} />}
        </div>
      )}
    </div>
  );
}
