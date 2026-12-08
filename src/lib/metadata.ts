import type { Metadata } from "next";
import { SITE_NAME } from "./site";

/** 모든 페이지 <head> 에 RSS 피드를 알린다 (페이지의 alternates 가 레이아웃 값을 덮어쓰므로 여기서도 넣는다) */
export const RSS_ALTERNATE_TYPES = { "application/rss+xml": [{ url: "/rss.xml", title: SITE_NAME }] };

interface PageMetadataInput {
  title: string;
  description: string;
  /** canonical 이자 og:url 로 쓰는 경로 */
  path: string;
  type?: "website" | "article";
  /** 검색 결과에 노출하지 않을 페이지 (공유 결과 페이지 등) */
  noIndex?: boolean;
  /** true 면 제목 뒤에 사이트 이름을 붙이지 않는다 (홈) */
  absoluteTitle?: boolean;
}

/**
 * 페이지 메타데이터: title·description·canonical·Open Graph·Twitter 카드를 한 번에.
 * 페이지에서 openGraph 를 지정하면 레이아웃 값이 통째로 바뀌므로 사이트 공통 값도 여기서 함께 넣는다.
 * og:image 는 각 경로의 opengraph-image 파일이 채운다.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  noIndex = false,
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path, types: RSS_ALTERNATE_TYPES },
    openGraph: { title, description, url: path, type, siteName: SITE_NAME, locale: "ko_KR" },
    twitter: { card: "summary_large_image", title, description },
    ...(noIndex && { robots: { index: false, follow: true } }),
  };
}
