import type { Metadata } from "next";
import { DocSection } from "@/components/ui/DocSection";
import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { formatDateKo } from "@/lib/format";
import { latestDraw } from "@/lib/lotto/data";
import { FUN_DISCLAIMER, SITE_NAME } from "@/lib/site";
import { storeData } from "@/lib/stores/data";
import { latestPension } from "@/lib/pension/data";
import { FIRST_STORE_ROUND } from "@/lib/stores/normalize";

export const metadata: Metadata = pageMetadata({
  title: "소개·데이터 출처·면책",
  description:
    `${SITE_NAME}의 데이터 출처, 갱신 시점, 개인정보 처리, 면책 안내.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <article className="max-w-4xl space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow="소개"
        title={SITE_NAME}
        description={
          <>
            로또 6/45 회차별 당첨번호와 당첨금, 번호별 통계를 보기 쉽게 정리하고, &ldquo;내 번호로 1회부터 샀다면 얼마를
            벌었을까?&rdquo;를 계산해 보는 사이트입니다.
          </>
        }
      />

      <DocSection title="데이터 출처와 갱신">
        <p>
          당첨번호와 등수별 당첨자 수·당첨금은 동행복권이 공개하는 추첨 결과를 가져와 저장합니다. 매주 토요일 밤 10시(한국
          시간)에 새 회차를 자동으로 추가하며(집계가 늦으면 일요일 오전), 현재 {latestDraw.round}회({formatDateKo(latestDraw.date)} 추첨)까지 반영되어
          있습니다.
        </p>
        <p>
          1등 당첨 판매점은 동행복권이 공개하는 당첨 판매점 정보({FIRST_STORE_ROUND}회부터 공개)를 같은 시각에 함께 가져오며, 현재{" "}
          {storeData.lastRound}회까지 반영되어 있습니다. 판매점 주소는 현재 주소이고, 도로명 주소가 없는 옛 판매점은 당첨 당시
          주소로 표시합니다.
        </p>
        <p>
          연금복권720+ 당첨번호와 등수별 당첨 매수도 동행복권 공개 결과를 같은 시각에 가져오며, 현재 {latestPension.round}회(
          {formatDateKo(latestPension.date)} 추첨)까지 반영되어 있습니다.
        </p>
        <p>자동 갱신이 실패하면 기존 데이터가 그대로 표시됩니다. 정확한 당첨 정보는 반드시 동행복권 공식 사이트에서 확인하세요.</p>
      </DocSection>

      <DocSection title="계산 방식">
        <ul className="list-disc space-y-1 pl-5">
          <li>시뮬레이터는 매주 1게임(1,000원)을 같은 번호로 샀다고 가정하고, 회차마다 실제 1인당 당첨금을 더합니다.</li>
          <li>당첨자가 없던 등수에 당첨되는 경우는 실제 당첨금을 알 수 없어 합계에서 뺍니다.</li>
          <li>통계는 당첨번호 6개 기준이며 보너스 번호는 따로 표시합니다.</li>
          <li>실수령액은 동행복권 당첨자 안내의 원천징수 세율로 계산한 참고값입니다.</li>
        </ul>
      </DocSection>

      <DocSection title="개인정보">
        <p>
          회원가입이나 로그인이 없고, 입력한 번호·생년월일 등은 브라우저 안에서만 계산에 쓰이며 서버로 보내거나 저장하지 않습니다.
          공유 링크에는 고른 번호만 주소에 담깁니다. 광고와 쿠키에 관한 내용은{" "}
          <Link href="/privacy" className="underline">
            개인정보처리방침
          </Link>
          을 확인하세요.
        </p>
      </DocSection>

      <DocSection title="사용한 자료">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            꿈해몽 아이콘:{" "}
            <a href="https://github.com/microsoft/fluentui-emoji" className="underline" rel="noopener noreferrer" target="_blank">
              Microsoft Fluent Emoji
            </a>{" "}
            (MIT 라이선스)
          </li>
          <li>글꼴: Pretendard, 공유 이미지용 Noto Sans KR (SIL Open Font License)</li>
        </ul>
      </DocSection>

      <DocSection title="면책">
        <p>
          번호 추천, 꿈해몽, 오늘의 번호, 조건 추천 등 모든 추천 기능은 {FUN_DISCLAIMER} 로또는 매 회차 모든 번호 조합의 당첨
          확률이 같으며, 과거 통계는 미래 결과를 예측하지 않습니다.
        </p>
        <p>이 사이트는 복권을 판매하거나 유료 번호를 제공하지 않으며, 특정 복권 판매·베팅 사이트와 관련이 없습니다.</p>
        <p>
          복권은 여유 자금으로 즐겨 주세요. 도박 문제로 어려움을 겪고 있다면 한국도박문제예방치유원(국번 없이 1336)에서 상담을 받을
          수 있습니다.
        </p>
      </DocSection>

      <p className="text-sm">
        <Link href="/" className="underline">
          홈으로
        </Link>
      </p>
    </article>
  );
}
