"use client";

import { useEffect } from "react";

// 카카오톡 안 브라우저에서는 알림을 못 받고, 로그인 메일 링크도 다른 브라우저에서 열려요.
// 그래서 카톡에서 열면 휴대폰 기본 브라우저(Chrome · 삼성 인터넷)로 바로 다시 열어요.
export function OpenExternal() {
  useEffect(() => {
    if (/KAKAOTALK/i.test(navigator.userAgent)) {
      location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(location.href);
    }
  }, []);
  return null;
}
