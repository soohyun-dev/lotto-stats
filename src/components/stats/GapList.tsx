import Link from "next/link";
import { LottoBall } from "@/components/LottoBall";
import type { NumberGap } from "@/lib/lotto/stats";

/** 오래 안 나온 번호 목록 */
export function GapList({ gaps }: { gaps: NumberGap[] }) {
  return (
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {gaps.map((g) => (
        <li key={g.number}>
          <Link
            href={`/number/${g.number}`}
            className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 hover:bg-zinc-50"
          >
            <LottoBall number={g.number} size="sm" />
            <span className="text-sm">
              <strong className="tabular-nums">{g.gap}</strong>회째
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
