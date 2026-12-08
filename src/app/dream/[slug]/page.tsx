import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { FunDisclaimer } from "@/components/FunDisclaimer";
import { JsonLd } from "@/components/JsonLd";
import { NumberLinks } from "@/components/NumberLinks";
import { DREAMS, type Dream } from "@/data/dreams";
import { categoryLabel, dreamNumbers, findDream, relatedDreams } from "@/lib/dreams";
import { encodeShare } from "@/lib/lotto/simulator";
import { pageMetadata } from "@/lib/metadata";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/structuredData";

export function generateStaticParams() {
  return DREAMS.map((d) => ({ slug: d.slug }));
}

function dreamFromParams(slug: string): Dream {
  const dream = findDream(slug);
  if (!dream) notFound();
  return dream;
}

export async function generateMetadata({ params }: PageProps<"/dream/[slug]">): Promise<Metadata> {
  const dream = dreamFromParams((await params).slug);
  return pageMetadata({
    title: `${dream.name} 로또번호 해몽`,
    description: `${dream.name} 해몽: ${dream.summary}. ${dream.interpretation[0]} ${dream.name}으로 정해지는 재미용 로또 번호도 확인하세요.`,
    path: `/dream/${dream.slug}`,
    type: "article",
  });
}

export default async function DreamPage({ params }: PageProps<"/dream/[slug]">) {
  const dream = dreamFromParams((await params).slug);
  const numbers = dreamNumbers(dream);
  const related = relatedDreams(dream);

  return (
    <article className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm text-zinc-500">
          <Link href="/dream" className="hover:underline">
            꿈해몽
          </Link>{" "}
          · {categoryLabel(dream.category)}
        </p>
        <h1 className="text-2xl font-extrabold">{dream.name} 해몽과 로또번호</h1>
        <p className="text-zinc-700">{dream.summary}</p>
      </header>

      <section className="space-y-2">
        <h2 className="text-lg font-bold">{dream.name} 해몽</h2>
        <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-zinc-800">
          {dream.interpretation.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 rounded-2xl border border-zinc-200 p-4">
        <h2 className="text-lg font-bold">{dream.name} 번호</h2>
        <NumberLinks numbers={numbers} size="lg" />
        <p className="text-xs text-zinc-500">꿈 이름으로 정해지는 번호라 언제 봐도 같습니다.</p>
        <FunDisclaimer />
        <Link href={`/simulator/${encodeShare(numbers, { kind: "all" })}`} className="block text-sm underline">
          이 번호로 1회부터 샀다면? →
        </Link>
      </section>

      <AdSlot name="dream-bottom" />

      {related.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-lg font-bold">다른 {categoryLabel(dream.category)} 꿈</h2>
          <ul className="flex flex-wrap gap-2">
            {related.map((d) => (
              <li key={d.slug}>
                <Link href={`/dream/${d.slug}`} className="block rounded-full border border-zinc-300 px-3 py-1.5 text-sm">
                  {d.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <JsonLd
        data={articleJsonLd({ headline: `${dream.name} 해몽과 로또번호`, description: dream.summary, path: `/dream/${dream.slug}` })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "꿈해몽", path: "/dream" },
          { name: dream.name, path: `/dream/${dream.slug}` },
        ])}
      />
    </article>
  );
}
