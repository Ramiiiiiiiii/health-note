import type { Metadata } from "next";
import "./globals.css";
import { OpenExternal } from "@/components/open-external";

export const metadata: Metadata = {
  title: "내 건강 노트",
  description: "혈압과 약을 큰 버튼으로 쉽게 기록하고, 주별 · 월별로 모아 보는 어르신 건강 기록장",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        {/* 글꼴: Pretendard (docs/design.md 2-2) */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="flex min-h-full flex-col">
        <OpenExternal />
        {children}
      </body>
    </html>
  );
}
