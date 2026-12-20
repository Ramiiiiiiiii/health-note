import type { MetadataRoute } from "next";

// 휴대폰 홈 화면에 "앱처럼" 추가할 수 있게 해요 (알림 아이콘도 여기서)
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "내 건강 노트",
    short_name: "건강 노트",
    description: "혈압과 약을 큰 버튼으로 쉽게 기록해요",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f7f5",
    theme_color: "#0066ff",
    lang: "ko",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
