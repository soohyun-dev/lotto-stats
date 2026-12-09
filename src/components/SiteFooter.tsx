import Link from "next/link";
import { FUN_DISCLAIMER, SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-line pb-24 lg:pb-0">
      <div className="mx-auto max-w-[1440px] space-y-2 px-5 py-8 text-xs leading-relaxed text-zinc-500 lg:px-10">
        <p>
          당첨 데이터 출처: 동행복권 공개 추첨 결과. 매주 토요일 밤 자동 갱신되며, 정확한 정보는 동행복권
          공식 사이트에서 확인하세요.
        </p>
        <p>번호 추천·해몽 등 모든 추천 기능은 {FUN_DISCLAIMER} 이 사이트는 복권을 판매하지 않습니다.</p>
        <p>
          <Link href="/about" className="underline">
            소개·면책
          </Link>
          <span className="mx-2">·</span>
          <Link href="/privacy" className="underline">
            개인정보처리방침
          </Link>
          <span className="mx-2">·</span>© {SITE_NAME}
        </p>
      </div>
    </footer>
  );
}
