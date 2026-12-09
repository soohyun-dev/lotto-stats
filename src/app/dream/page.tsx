import type { Metadata } from "next";
import { EmojiIcon } from "@/components/dream/EmojiIcon";
import { Card, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { FunDisclaimer } from "@/components/FunDisclaimer";
import { DREAMS } from "@/data/dreams";
import { categoryIconPath, dreamIconPath, dreamsByCategory } from "@/lib/dreams";

export const metadata: Metadata = pageMetadata({
  title: "꿈해몽 로또번호 - 돼지꿈·용꿈·조상꿈 해몽과 번호",
  description: `돼지꿈, 용꿈, 불꿈, 조상꿈 등 ${DREAMS.length}가지 꿈의 해몽과 꿈마다 정해지는 재미용 로또 번호.`,
  path: "/dream",
});

export default function DreamIndexPage() {
  return (
    <div className="space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow="재미로 뽑기"
        title="꿈해몽 로또번호"
        description="간밤에 꾼 꿈을 골라 보세요. 전해 내려오는 해몽과 꿈마다 정해진 번호를 보여 드립니다."
        aside={<FunDisclaimer />}
      />
      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3 lg:gap-5">
        {dreamsByCategory().map((category) => (
          <Card key={category.key}>
            <CardTitle
              title={`${category.label} 꿈`}
              icon={<EmojiIcon src={categoryIconPath(category.key)} size={24} />}
            />
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-3 2xl:grid-cols-4">
              {category.dreams.map((dream) => (
                <li key={dream.slug}>
                  <Link
                    href={`/dream/${dream.slug}`}
                    className="press flex flex-col items-center gap-1.5 rounded-2xl bg-canvas px-2 py-3 text-center text-sm font-semibold hover:bg-zinc-200"
                  >
                    <EmojiIcon src={dreamIconPath(dream.slug)} size={40} />
                    {dream.name}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
      <AdSlot name="dream-index-bottom" />
    </div>
  );
}
