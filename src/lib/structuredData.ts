import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site";

const absoluteUrl = (path: string) => `${SITE_URL}${path}`;

export function websiteJsonLd() {
  return { "@type": "WebSite", name: SITE_NAME, url: SITE_URL, description: SITE_DESCRIPTION, inLanguage: "ko-KR" };
}

/** 이동 경로. 홈은 자동으로 맨 앞에 붙는다. */
export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  const items = [{ name: "홈", path: "/" }, ...trail];
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function articleJsonLd({ headline, description, path }: { headline: string; description: string; path: string }) {
  return {
    "@type": "Article",
    headline,
    description,
    mainEntityOfPage: absoluteUrl(path),
    inLanguage: "ko-KR",
    publisher: { "@type": "Organization", name: SITE_NAME },
  };
}
