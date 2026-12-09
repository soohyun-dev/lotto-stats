import Link from "next/link";
import { formatCount } from "@/lib/format";
import type { RegionSummary } from "@/lib/stores/analysis";
import { regionByName } from "@/lib/stores/regions";

/** 시·도별 1등 장수 막대. 숫자를 글자로 함께 적어 막대는 보조 표시다 */
export function RegionBars({ regions, current }: { regions: RegionSummary[]; current?: string }) {
  const max = Math.max(1, ...regions.map((r) => r.wins));
  return (
    <ol className="space-y-1">
      {regions.map((r) => {
        const region = regionByName(r.region);
        const label = (
          <>
            <span className="w-20 shrink-0 text-sm font-semibold">{r.region}</span>
            <span className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-canvas" aria-hidden="true">
              <span
                className={`absolute inset-y-0 left-0 rounded-full ${r.region === current ? "bg-brand-strong" : "bg-brand"}`}
                style={{ width: `${(r.wins / max) * 100}%` }}
              />
            </span>
            <span className="num w-28 shrink-0 text-right text-sm">
              <strong>{formatCount(r.wins)}</strong>
              <span className="text-zinc-500"> · {formatCount(r.stores)}곳</span>
            </span>
          </>
        );
        return (
          <li key={r.region}>
            {region ? (
              <Link
                href={`/store/${region.slug}`}
                aria-current={r.region === current ? "page" : undefined}
                className="press flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-zinc-50"
              >
                {label}
              </Link>
            ) : (
              <span className="flex items-center gap-3 px-2 py-1.5">{label}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
