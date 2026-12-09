import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { AdSlot } from "@/components/AdSlot";
import { TodayNumbers } from "@/components/today/TodayNumbers";

export const metadata: Metadata = pageMetadata({
  title: "오늘의 로또번호 - 생년월일·띠·별자리·MBTI로 보는 행운 번호",
  description:
    "생년월일과 MBTI를 넣으면 띠와 별자리를 함께 보여 주고, 오늘 날짜로 정해지는 재미용 로또 번호 6개를 뽑아 드립니다.",
  path: "/today",
});

export default function TodayPage() {
  return (
    <div className="space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow="재미로 뽑기"
        title="오늘의 로또번호"
        description="생년월일로 띠와 별자리를 찾고, 오늘 날짜와 함께 번호 6개를 정합니다."
      />
      <TodayNumbers />
      <AdSlot name="today-bottom" />
    </div>
  );
}
