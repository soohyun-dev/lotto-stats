import type { ReactNode } from "react";
import { Card, CardTitle } from "./Card";

/** 소개·개인정보처리방침 같은 문서형 페이지의 한 단락 */
export function DocSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="space-y-2 text-[15px] leading-relaxed text-zinc-700">
      <CardTitle title={title} />
      {children}
    </Card>
  );
}
