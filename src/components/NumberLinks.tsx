import Link from "next/link";
import { LottoBall } from "./LottoBall";

interface NumberLinksProps {
  numbers: readonly number[];
  size?: React.ComponentProps<typeof LottoBall>["size"];
}

/** 번호 공을 번호별 페이지 링크로 */
export function NumberLinks({ numbers, size = "md" }: NumberLinksProps) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {numbers.map((n) => (
        <li key={n}>
          <Link href={`/number/${n}`} aria-label={`${n}번 통계`}>
            <LottoBall number={n} size={size} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
