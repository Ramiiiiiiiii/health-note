import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// 서버(페이지 · 서버 액션 · 라우트)에서 쓰는 Supabase 연결.
// 로그인 정보는 쿠키에 있고, 키는 .env.local에서만 읽어요.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // 페이지를 그리는 중에는 쿠키를 쓸 수 없어요. proxy.ts가 대신 새로 고쳐 줘요.
          }
        },
      },
    },
  );
}
