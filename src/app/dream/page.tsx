import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { FunDisclaimer } from "@/components/FunDisclaimer";
import { DREAMS } from "@/data/dreams";
import { dreamsByCategory } from "@/lib/dreams";

export const metadata: Metadata = pageMetadata({
  title: "꿈해몽 로또번호 - 돼지꿈·용꿈·조상꿈 해몽과 번호",
  description:
    `돼지꿈, 용꿈, 불꿈, 조상꿈 등 ${DREAMS.length}가지 꿈의 해몽과 꿈마다 정해지는 재미용 로또 번호.`,
  path: "/dream",
});

export default function DreamIndexPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-extrabold">꿈해몽 로또번호</h1>
        <p className="text-sm text-zinc-600">간밤에 꾼 꿈을 골라 보세요. 전해 내려오는 해몽과 꿈마다 정해진 번호를 보여 드립니다.</p>
        <FunDisclaimer />
      </header>
      {dreamsByCategory().map((category) => (
        <section key={category.key} className="space-y-2">
          <h2 className="text-lg font-bold">{category.label}</h2>
          <ul className="flex flex-wrap gap-2">
            {category.dreams.map((dream) => (
              <li key={dream.slug}>
                <Link
                  href={`/dream/${dream.slug}`}
                  className="block rounded-full border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50"
                >
                  {dream.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <AdSlot name="dream-index-bottom" />
    </div>
  );
}
