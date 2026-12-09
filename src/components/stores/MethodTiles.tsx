import { formatCount } from "@/lib/format";
import type { MethodCounts } from "@/lib/stores/analysis";

const TILES: [keyof MethodCounts, string][] = [
  ["auto", "자동"],
  ["manual", "수동"],
  ["semi", "반자동"],
];

/** 자동·수동·반자동 1등 비율 */
export function MethodTiles({ counts }: { counts: MethodCounts }) {
  const total = counts.auto + counts.manual + counts.semi;
  return (
    <dl className="grid grid-cols-3 gap-2">
      {TILES.map(([key, label]) => (
        <div key={key} className="rounded-2xl bg-canvas p-3">
          <dt className="text-xs text-zinc-500">{label}</dt>
          <dd className="num mt-1 text-xl font-bold">{total ? Math.round((counts[key] / total) * 100) : 0}%</dd>
          <dd className="num text-xs text-zinc-500">{formatCount(counts[key])}장</dd>
        </div>
      ))}
    </dl>
  );
}
