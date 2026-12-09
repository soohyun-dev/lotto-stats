import type { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { MyNumbers } from "@/components/myNumbers/MyNumbers";
import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "내 번호 저장·당첨 확인 - 매주 자동 결과 확인",
  description:
    "자주 사는 로또 번호를 저장해 두면 새 회차가 나올 때마다 당첨 여부와 저장한 뒤의 성적을 바로 보여 줍니다. 로그인 없이 이 기기에만 저장됩니다.",
  path: "/my",
});

export default function MyNumbersPage() {
  return (
    <div className="space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow="당첨 정보"
        title="내 번호"
        description="자주 사는 번호를 저장해 두면 매주 새 회차 결과를 바로 확인할 수 있어요. 로그인 없이 이 기기에만 저장됩니다."
      />
      <MyNumbers />
      <AdSlot name="my-bottom" />
    </div>
  );
}
