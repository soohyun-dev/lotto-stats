import type { Metadata } from "next";
import { DocSection } from "@/components/ui/DocSection";
import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";

const EFFECTIVE_DATE = "2026년 12월 9일";

export const metadata: Metadata = pageMetadata({
  title: "개인정보처리방침",
  description: `${SITE_NAME}의 개인정보 처리, 쿠키와 광고(Google AdSense)에 관한 안내.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <article className="max-w-4xl space-y-4 lg:space-y-5">
      <PageHeader eyebrow="안내" title="개인정보처리방침" description={`시행일: ${EFFECTIVE_DATE}`} />

      <DocSection title="1. 수집하는 개인정보">
        <p>
          {SITE_NAME}는 회원가입·로그인 기능이 없으며 이름, 연락처 등 개인을 식별할 수 있는 정보를 직접 수집하지 않습니다.
          시뮬레이터·오늘의 번호 등에 입력하는 번호와 생년월일은 이용자의 브라우저 안에서만 계산에 쓰이고 서버로 전송되거나
          저장되지 않습니다.
        </p>
        <p>
          &quot;내 번호&quot;에 저장한 번호는 이용자 브라우저의 로컬 저장소(localStorage)에만 보관되며 서버로 전송되지
          않습니다. 브라우저의 사이트 데이터를 지우거나 내 번호 화면에서 삭제하면 바로 없어집니다.
        </p>
      </DocSection>

      <DocSection title="2. 쿠키와 광고">
        <p>
          이 사이트는 Google AdSense 광고를 게재할 수 있습니다. Google 등 제3자 광고 사업자는 쿠키를 사용해 이용자가 이
          사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를 제공할 수 있습니다.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Google 의 광고 쿠키 사용으로 Google 과 파트너는 이 사이트 및 다른 사이트 방문 기록에 따라 광고를 게재할 수 있습니다.
          </li>
          <li>
            이용자는{" "}
            <a href="https://adssettings.google.com" className="underline" rel="noopener noreferrer" target="_blank">
              Google 광고 설정
            </a>
            에서 맞춤 광고를 끌 수 있으며,{" "}
            <a href="https://www.aboutads.info/choices" className="underline" rel="noopener noreferrer" target="_blank">
              aboutads.info
            </a>
            에서 다른 제3자 광고 사업자의 맞춤 광고 쿠키도 거부할 수 있습니다.
          </li>
          <li>
            자세한 내용은{" "}
            <a
              href="https://policies.google.com/technologies/ads?hl=ko"
              className="underline"
              rel="noopener noreferrer"
              target="_blank"
            >
              Google 광고 정책
            </a>
            을 참고하세요.
          </li>
        </ul>
        <p>브라우저 설정에서 쿠키 저장을 거부할 수 있으며, 이 경우에도 사이트의 모든 기능을 이용할 수 있습니다.</p>
      </DocSection>

      <DocSection title="3. 접속 기록">
        <p>
          사이트를 호스팅하는 Vercel 은 서비스 운영과 보안을 위해 접속 IP, 브라우저 정보 등 기본 접속 기록을 일시적으로 처리할 수
          있습니다. {SITE_NAME}는 이 기록으로 개인을 식별하지 않습니다.
        </p>
      </DocSection>

      <DocSection title="4. 방침 변경">
        <p>이 방침이 바뀌면 이 페이지에 시행일과 함께 알립니다.</p>
      </DocSection>
    </article>
  );
}
