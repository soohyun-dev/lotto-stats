export interface DataStatusProps {
  latestRound: number;
  /** 예: "12월 5일 추첨" */
  latestDrawLabel: string;
}

/** 사이드바 아래: 지금 어느 회차까지 반영됐는지, 언제 갱신되는지 */
export function DataStatus({ latestRound, latestDrawLabel }: DataStatusProps) {
  return (
    <div className="m-3 rounded-2xl bg-canvas p-3.5 text-xs leading-relaxed text-zinc-500">
      <p className="flex items-center gap-1.5 font-semibold text-ink">
        <span className="h-2 w-2 rounded-full bg-good" aria-hidden="true" />
        {latestRound}회까지 반영
      </p>
      <p className="mt-0.5">{latestDrawLabel} · 매주 토요일 밤 자동 갱신</p>
    </div>
  );
}
