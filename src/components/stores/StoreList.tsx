import Link from "next/link";
import { Pill } from "@/components/ui/Pill";
import { mapLink, type MethodCounts } from "@/lib/stores/analysis";
import { isOnlineStore } from "@/lib/stores/normalize";
import type { Store } from "@/lib/stores/types";

const METHOD_LABEL: [keyof MethodCounts, string][] = [
  ["auto", "자동"],
  ["manual", "수동"],
  ["semi", "반자동"],
];

export function methodText(methods: MethodCounts): string {
  return METHOD_LABEL.filter(([key]) => methods[key] > 0)
    .map(([key, label]) => `${label} ${methods[key]}`)
    .join(" · ");
}

export interface StoreListItem {
  store: Store;
  /** 왼쪽 순위 숫자. 없으면 비운다 */
  rank?: number;
  /** 오른쪽 굵은 글자 (예: "1등 12번") */
  headline: string;
  methods: MethodCounts;
  /** 1등이 나온 회차 (최근 순) */
  rounds?: number[];
}

const VISIBLE_ROUNDS = 3;

/** 판매점 목록 한 덩어리. 순위표와 회차별 판매점에 함께 쓴다 */
export function StoreList({ items }: { items: StoreListItem[] }) {
  return (
    <ol className="divide-y divide-zinc-100">
      {items.map((item) => (
        <li key={item.store.id} className="flex gap-3 py-3">
          {item.rank !== undefined && (
            <span className="w-7 shrink-0 pt-0.5 text-right font-bold tabular-nums text-zinc-500">{item.rank}</span>
          )}
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-bold">{item.store.name}</span>
                {item.store.closed && <Pill tone="muted">폐점</Pill>}
              </span>
              <span className="num shrink-0 text-sm font-bold">{item.headline}</span>
            </div>
            <p className="text-sm text-zinc-600">{item.store.address}</p>
            <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-500">
              <span>{methodText(item.methods)}</span>
              {item.rounds && <RoundLinks rounds={item.rounds} />}
              {!item.store.closed && !isOnlineStore(item.store) && (
                <a href={mapLink(item.store)} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                  지도<span className="sr-only">에서 {item.store.name} 보기 (새 창)</span>
                </a>
              )}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function RoundLinks({ rounds }: { rounds: number[] }) {
  const hidden = rounds.length - VISIBLE_ROUNDS;
  return (
    <span>
      {rounds.slice(0, VISIBLE_ROUNDS).map((round, i) => (
        <span key={round}>
          {i > 0 && ", "}
          <Link href={`/round/${round}`} className="underline">
            {round}회
          </Link>
        </span>
      ))}
      {hidden > 0 && ` 외 ${hidden}회`}
    </span>
  );
}
