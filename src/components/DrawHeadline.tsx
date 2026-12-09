import Link from "next/link";
import { BallRow } from "./LottoBall";
import { formatDateKo } from "@/lib/format";
import type { Draw } from "@/lib/lotto/types";

interface DrawHeadlineProps {
  draw: Draw;
  /** 회차 제목을 회차 페이지 링크로 만들지 */
  linkTitle?: boolean;
  as?: "h1" | "h2";
}

/** 회차·추첨일·당첨번호 */
export function DrawHeadline({ draw, linkTitle = false, as: Heading = "h2" }: DrawHeadlineProps) {
  const title = `${draw.round}회 당첨번호`;
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <Heading className="text-xl font-bold lg:text-2xl">
          {linkTitle ? (
            <Link href={`/round/${draw.round}`} className="hover:underline">
              {title}
            </Link>
          ) : (
            title
          )}
        </Heading>
        <span className="text-sm text-zinc-500">{formatDateKo(draw.date)} 추첨</span>
      </div>
      <BallRow numbers={draw.numbers} bonus={draw.bonus} size="xl" />
    </div>
  );
}
