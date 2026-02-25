import type { Metadata, Viewport } from "next";

import GoogleAnalytics from "./components/analytics/google-analytics";
import SiteHeader from "./components/site-header";
import SiteTabs from "./components/site-tabs";
import "./globals.css";

const SITE_URL = "https://saju-doctor-next-build.vercel.app";
const SITE_NAME = "전치사주 — 병원 컨셉 사주 진단";
const SITE_DESCRIPTION =
  "복잡한 한자 없이, 병원 진단서처럼 명쾌하게. 2026년 운세를 1분 만에 무료로 확인하세요.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | 전치사주`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "사주",
    "운세",
    "2026 운세",
    "신년 운세",
    "사주 풀이",
    "무료 운세",
    "궁합",
    "사주 진단",
    "전치사주",
  ],
  authors: [{ name: "전치사주" }],
  creator: "전치사주",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "전치사주 - 2026년 운세 진단",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [`${SITE_URL}/opengraph-image`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
  other: {
    "naver-site-verification": "", // Add Naver Search Advisor code here
    "google-site-verification": "", // Add Google Search Console code here
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#3182F6",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="bg-bg-base text-text-primary antialiased">
        <GoogleAnalytics />
        <div
          className="mx-auto min-h-screen max-w-[760px] bg-white"
          style={{ backgroundImage: "url('/격자무늬 배경.avif')", backgroundRepeat: "repeat", backgroundSize: "auto" }}
        >
          {/* Header */}
          <SiteHeader />

          {/* Main Content — offset for fixed header & bottom nav */}
          <main className="pt-14 pb-[84px]">
            {children}
          </main>

          {/* Bottom Navigation */}
          <SiteTabs />
        </div>
      </body>
    </html>
  );
}
