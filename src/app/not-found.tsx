import Link from "next/link";
import { latestDraw } from "@/lib/lotto/data";

const SUGGESTIONS = [
  { href: "/", label: "홈" },
  { href: `/round/${latestDraw.round}`, label: `최신 ${latestDraw.round}회 당첨번호` },
  { href: "/simulator", label: "1회부터 샀다면? 시뮬레이터" },
  { href: "/stats", label: "번호 통계" },
];

export default function NotFound() {
  return (
    <div className="space-y-4 py-10 text-center">
      <h1 className="text-2xl font-extrabold">페이지를 찾을 수 없습니다</h1>
      <p className="text-sm text-zinc-600">주소가 바뀌었거나 아직 추첨되지 않은 회차일 수 있습니다.</p>
      <ul className="flex flex-wrap justify-center gap-2">
        {SUGGESTIONS.map((s) => (
          <li key={s.href}>
            <Link href={s.href} className="block rounded-full border border-zinc-300 px-3 py-1.5 text-sm">
              {s.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
