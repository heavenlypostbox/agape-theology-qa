import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "아가페 조직신학 Q&A | 하늘우체통TV",
  description:
    "새 언약에 기초한 하나님의 조건없는 아가페 사랑 문답집 — 2026년 이후 하늘우체통TV·네이버 블로그 아카이브",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "아가페 Q&A",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#EAF3FB",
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
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Serif+KR:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans text-ink-900 antialiased">{children}</body>
    </html>
  );
}
