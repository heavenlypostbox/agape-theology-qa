import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://agape-theology-qa.vercel.app"),
  title: "아가페 조직신학 Q&A | 하늘우체통TV",
  description:
    "새 언약에 기초한 하나님의 조건없는 아가페 사랑 문답집 — 2026년 이후 하늘우체통TV·네이버 블로그 아카이브",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "아가페신학",
    statusBarStyle: "default",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "https://agape-theology-qa.vercel.app",
    siteName: "하늘우체통 아가페신학 아카이브",
    title: "아가페 조직신학 Q&A",
    description: "새 언약에 기초한 하나님의 조건없는 아가페 사랑 문답집",
    images: [
      {
        url: "/og-image.png?v=3",
        width: 1200,
        height: 630,
        alt: "하늘우체통 아가페신학 아카이브 — 아가페 조직신학 Q&A",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "아가페 조직신학 Q&A",
    description: "새 언약에 기초한 하나님의 조건없는 아가페 사랑 문답집",
    images: ["/og-image.png?v=3"],
  },
};

export const viewport: Viewport = {
  themeColor: "#EFE2CE",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700;800;900&family=Noto+Serif+KR:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans text-ink-900 antialiased">{children}</body>
    </html>
  );
}
