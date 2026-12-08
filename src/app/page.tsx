import Link from "next/link";

// 메인 화면은 4단계에서 만든다
export default function Home() {
  return (
    <Link href="/simulator" className="underline">
      시뮬레이터로 이동
    </Link>
  );
}
