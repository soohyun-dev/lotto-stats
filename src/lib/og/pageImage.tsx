import { ImageResponse } from "next/og";
import { ogFontOptions } from "./font";
import { OG_SIZE } from "./SimulationCard";
import { SiteCard } from "./SiteCard";

export const OG_CONTENT_TYPE = "image/png";

type SiteCardProps = React.ComponentProps<typeof SiteCard>;

/** SiteCard 하나로 OG 이미지 응답을 만든다 */
export async function renderSiteCard(props: SiteCardProps) {
  return new ImageResponse(<SiteCard {...props} />, { ...OG_SIZE, fonts: await ogFontOptions() });
}

/** 고정 문구 페이지용 opengraph-image 기본 내보내기를 만든다 */
export function staticPageImage(props: SiteCardProps) {
  return function Image() {
    return renderSiteCard(props);
  };
}
