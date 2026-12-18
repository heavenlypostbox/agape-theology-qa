import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "아가페 조직신학 Q&A | 하늘우체통TV",
  description:
    "2026년 이후 하늘우체통TV·네이버 블로그 아카이브를 바탕으로 지속 업데이트되는 새 언약 · 조건 없는 아가페 사랑 조직신학 Q&A 웹 앱",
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
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Serif+KR:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans text-ink-900 antialiased">{children}</body>
    </html>
  );
}
