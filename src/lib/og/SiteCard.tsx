import { logoDataUri } from "@/components/LogoMark";
import { SITE_NAME } from "@/lib/site";
import { OgBall } from "./OgBall";

const COLORS = { background: "#18181b", muted: "#a1a1aa" };

interface SiteCardProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  numbers?: readonly number[];
  bonus?: number;
  /** 오른쪽 위에 크게 둘 아이콘 (data URI) */
  icon?: string;
}

const ICON_SIZE = 220;

/** 사이트 공통 OG 카드: 제목 + (선택) 번호 공 */
export function SiteCard({ eyebrow = SITE_NAME, title, subtitle, numbers, bonus, icon }: SiteCardProps) {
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
        position: "relative",
      }}
    >
      {icon && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={icon} width={ICON_SIZE} height={ICON_SIZE} alt="" style={{ position: "absolute", top: 70, right: 80 }} />
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 36, color: COLORS.muted }}>
        {/* satori(ImageResponse) 는 next/image 를 지원하지 않아 img 를 쓴다 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoDataUri()} width={52} height={52} alt="" />
        {eyebrow}
      </div>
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
