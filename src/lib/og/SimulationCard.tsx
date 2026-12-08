import { formatCount, formatSignedPercent, formatWonShort } from "@/lib/format";
import type { SimulationResult } from "@/lib/lotto/simulator";
import { SITE_NAME } from "@/lib/site";
import { OgBall } from "./OgBall";

export const OG_SIZE = { width: 1200, height: 630 };

const COLORS = { background: "#18181b", muted: "#a1a1aa", gain: "#6ee7b7", loss: "#fda4af" };

export function SimulationCard({ result, periodText }: { result: SimulationResult; periodText: string }) {
  const profit = result.totalPrize - result.spent;
  const topRank = [1, 2, 3, 4, 5].find((rank) => result.rankCounts[rank] > 0);
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: 64,
        background: COLORS.background,
        color: "white",
        fontFamily: "NotoSansKR",
      }}
    >
      <div style={{ fontSize: 34, color: COLORS.muted }}>{`내 번호로 ${periodText} 매주 샀다면?`}</div>
      <div style={{ display: "flex", gap: 16, marginTop: 28 }}>
        {result.ticket.map((n) => (
          <OgBall key={n} number={n} />
        ))}
      </div>
      <div style={{ fontSize: 104, lineHeight: 1, marginTop: 40, color: profit >= 0 ? COLORS.gain : COLORS.loss }}>
        {formatSignedPercent(result.returnRate)}
      </div>
      <div style={{ fontSize: 32, marginTop: 20, color: COLORS.muted }}>
        {`${formatCount(result.games)}주 · 구매 ${formatWonShort(result.spent)} · 당첨금 ${formatWonShort(result.totalPrize)}${topRank ? ` · 최고 ${topRank}등` : ""}`}
      </div>
      <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", fontSize: 26, color: COLORS.muted }}>
        <span>{SITE_NAME}</span>
        <span>재미용이며 당첨 확률과 무관합니다</span>
      </div>
    </div>
  );
}

export function SimulatorIntroCard() {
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
      <div style={{ fontSize: 40, color: COLORS.muted }}>{SITE_NAME}</div>
      <div style={{ fontSize: 76, marginTop: 20 }}>내 번호로 1회부터</div>
      <div style={{ fontSize: 76 }}>로또를 샀다면?</div>
      <div style={{ display: "flex", gap: 16, marginTop: 48 }}>
        {[3, 7, 14, 25, 36, 42].map((n) => (
          <OgBall key={n} number={n} size={72} />
        ))}
      </div>
    </div>
  );
}
