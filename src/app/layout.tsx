import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { JsonLd } from "@/components/JsonLd";
import { RSS_ALTERNATE_TYPES } from "@/lib/metadata";
import { SiteFooter } from "@/components/SiteFooter";
import { AppShell } from "@/components/shell/AppShell";
import { formatDateKo } from "@/lib/format";
import { latestDraw } from "@/lib/lotto/data";
import { ADSENSE_CLIENT, ADSENSE_SCRIPT_SRC } from "@/lib/ads";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { GOOGLE_SITE_VERIFICATION, verificationMetaTags } from "@/lib/siteVerification";
import { websiteJsonLd } from "@/lib/structuredData";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} - 로또 당첨번호·통계·시뮬레이터`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: { siteName: SITE_NAME, locale: "ko_KR", type: "website" },
  alternates: { types: RSS_ALTERNATE_TYPES },
  verification: { google: GOOGLE_SITE_VERIFICATION },
  // 네이버·빙 사이트 확인, 애드센스 사이트 소유 확인
  other: {
    ...verificationMetaTags(),
    ...(ADSENSE_CLIENT && { "google-adsense-account": ADSENSE_CLIENT }),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f2f4f6",
};

/** 쓰는 글자만 내려받는 Pretendard 동적 서브셋 */
const PRETENDARD_CSS =
  "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="stylesheet" href={PRETENDARD_CSS} crossOrigin="anonymous" />
      </head>
      <body className="flex min-h-full flex-col bg-canvas text-ink">
        <AppShell dataStatus={{ latestRound: latestDraw.round, latestDrawLabel: `${formatDateKo(latestDraw.date)} 추첨` }}>
          <main className="mx-auto w-full max-w-[1440px] px-5 pt-4 pb-10 lg:px-10 lg:pt-10">{children}</main>
          <SiteFooter />
        </AppShell>
        <JsonLd data={websiteJsonLd()} />
        {ADSENSE_SCRIPT_SRC && (
          <Script src={ADSENSE_SCRIPT_SRC} strategy="lazyOnload" crossOrigin="anonymous" async />
        )}
      </body>
    </html>
  );
}
