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
          <Link href={`/number/${n}`}>
            <LottoBall number={n} size={size} />
            {/* 보이는 숫자를 그대로 이름 앞에 두어 음성 명령("6 누르기")과 맞춘다 */}
            <span className="sr-only"> 번 통계 보기</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
