import { notFound } from "next/navigation";
import { DREAMS } from "@/data/dreams";
import { dreamIconPath, dreamNumbers, findDream } from "@/lib/dreams";
import { publicSvgDataUri } from "@/lib/og/publicAsset";
import { renderSiteCard } from "@/lib/og/pageImage";
import { OG_SIZE } from "@/lib/og/SimulationCard";

export const alt = "꿈해몽 로또번호";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return DREAMS.map((d) => ({ slug: d.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const dream = findDream((await params).slug);
  if (!dream) notFound();
  return renderSiteCard({
    title: `${dream.name} 해몽과 로또번호`,
    subtitle: dream.summary,
    numbers: dreamNumbers(dream),
    icon: await publicSvgDataUri(dreamIconPath(dream.slug)),
  });
}
