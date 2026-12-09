import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FunDisclaimer } from "@/components/FunDisclaimer";
import { EmojiIcon } from "@/components/dream/EmojiIcon";
import { Card, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { JsonLd } from "@/components/JsonLd";
import { NumberLinks } from "@/components/NumberLinks";
import { DREAMS, type Dream } from "@/data/dreams";
import { categoryLabel, dreamIconPath, dreamNumbers, findDream, relatedDreams } from "@/lib/dreams";
import { encodeShare } from "@/lib/lotto/simulator";
import { pageMetadata } from "@/lib/metadata";
import { articleJsonLd } from "@/lib/structuredData";

export function generateStaticParams() {
  return DREAMS.map((d) => ({ slug: d.slug }));
}

function dreamFromParams(slug: string): Dream {
  const dream = findDream(slug);
  if (!dream) notFound();
  return dream;
}

export async function generateMetadata({
  params,
}: PageProps<"/dream/[slug]">): Promise<Metadata> {
  const dream = dreamFromParams((await params).slug);
  return pageMetadata({
    title: `${dream.name} 로또번호 해몽`,
    description: `${dream.name} 해몽: ${dream.summary}. ${dream.interpretation[0]} ${dream.name}으로 정해지는 재미용 로또 번호도 확인하세요.`,
    path: `/dream/${dream.slug}`,
    type: "article",
  });
}

export default async function DreamPage({
  params,
}: PageProps<"/dream/[slug]">) {
  const dream = dreamFromParams((await params).slug);
  const numbers = dreamNumbers(dream);
  const related = relatedDreams(dream);

  return (
    <article className="space-y-4 lg:space-y-5">
      <Breadcrumbs
        trail={[
          { name: "꿈해몽", path: "/dream" },
          { name: dream.name, path: `/dream/${dream.slug}` },
        ]}
      />
      <PageHeader
        eyebrow={`${categoryLabel(dream.category)} 꿈`}
        title={`${dream.name} 해몽과 로또번호`}
        description={dream.summary}
        leading={
          <span className="rounded-card grid h-20 w-20 shrink-0 place-items-center bg-white lg:h-24 lg:w-24">
            <EmojiIcon src={dreamIconPath(dream.slug)} size={56} className="lg:h-16 lg:w-16" />
          </span>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_420px] lg:gap-5">
        <Card>
          <CardTitle title={`${dream.name} 해몽`} />
          <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-zinc-700">
            {dream.interpretation.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Card>

        <section className="rounded-card space-y-4 bg-ink p-5 text-white lg:sticky lg:top-6 lg:p-6">
          <h2 className="text-[17px] font-bold">{dream.name} 번호</h2>
          <NumberLinks numbers={numbers} size="xl" />
          <p className="text-xs text-zinc-300">
            꿈 이름으로 정해지는 번호라 언제 봐도 같습니다.
          </p>
          <FunDisclaimer />
          <Link
            href={`/simulator/${encodeShare(numbers, { kind: "all" })}`}
            className="press block rounded-2xl bg-white/15 px-4 py-3 text-sm font-semibold"
          >
            이 번호로 1회부터 샀다면? ›
          </Link>
        </section>
      </div>

      <AdSlot name="dream-bottom" />

      {related.length > 0 && (
        <Card>
          <CardTitle title={`다른 ${categoryLabel(dream.category)} 꿈`} />
          <ul className="flex flex-wrap gap-2">
            {related.map((d) => (
              <li key={d.slug}>
                <Link href={`/dream/${d.slug}`} className="chip press flex items-center gap-1.5">
                  <EmojiIcon src={dreamIconPath(d.slug)} size={20} />
                  {d.name}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <JsonLd
        data={articleJsonLd({
          headline: `${dream.name} 해몽과 로또번호`,
          description: dream.summary,
          path: `/dream/${dream.slug}`,
        })}
      />
    </article>
  );
}
