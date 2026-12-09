import type { ReactNode } from "react";

/** 넓은 화면: 왼쪽 입력 패널 + 오른쪽 결과. 좁은 화면: 위아래로 쌓인다. */
export function SplitLayout({ children }: { children: ReactNode }) {
  return <div className="grid items-start gap-4 lg:grid-cols-[minmax(340px,420px)_1fr] lg:gap-5">{children}</div>;
}

/** 왼쪽 입력 카드. 결과가 길어도 스크롤 중 화면에 남는다 */
export function InputPanel({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <section aria-label={label} className="rounded-card space-y-5 bg-white p-5 lg:sticky lg:top-6 lg:p-6">
      {children}
    </section>
  );
}

/** 오른쪽 결과 영역 */
export function ResultPane({ children }: { children: ReactNode }) {
  return (
    <section aria-live="polite" className="min-w-0 space-y-4">
      {children}
    </section>
  );
}
