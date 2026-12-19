"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import { buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/notice";
import { Screen } from "@/components/page-header";

// 메일 속 로그인 링크를 누르면 여기로 와요. 주소 뒤(#)에 붙은 로그인 정보를 쿠키에 저장하고 홈으로 가요.
// 어느 브라우저에서 열어도 그 브라우저에서 로그인돼요.
export default function ConfirmPage() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(location.hash.slice(1));
    const access_token = hash.get("access_token");
    const refresh_token = hash.get("refresh_token");
    if (!access_token || !refresh_token) {
      console.error("로그인 링크 확인 실패:", hash.get("error_code"), hash.get("error_description"));
      setFailed(true);
      return;
    }
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );
    supabase.auth.setSession({ access_token, refresh_token }).then(({ error }) => {
      if (error) {
        console.error("로그인 저장 실패:", error.message);
        setFailed(true);
      } else {
        location.replace("/");
      }
    });
  }, []);

  return (
    <Screen>
      {failed ? (
        <>
          <Notice tone="error">
            로그인 링크가 오래됐거나 이미 쓰였어요. 다시 받아서 <b>가장 최근 메일</b>의 링크를 눌러 주세요.
          </Notice>
          <Link href="/login" className={buttonVariants()}>
            로그인 링크 다시 받기
          </Link>
        </>
      ) : (
        <p className="pt-lg text-center text-title font-bold">로그인하고 있어요…</p>
      )}
    </Screen>
  );
}
