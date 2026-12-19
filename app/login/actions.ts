"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient as createSupabase } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// 이메일로 로그인 링크를 보내요. (decisions 2번: 비밀번호 없음)
export async function sendLoginLink(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  if (!email || !email.includes("@")) {
    redirect("/login?error=email");
  }

  const origin = (await headers()).get("origin") ?? "http://localhost:3000";
  // 링크를 "다른 브라우저"(Gmail 앱 → Chrome 등)에서 열어도 로그인되게 implicit 방식으로 보내요.
  // (예전 PKCE 방식은 버튼 누른 브라우저와 링크 연 브라우저가 같아야만 됐어요.)
  const supabase = createSupabase(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false } },
  );
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origin}/auth/confirm` },
  });

  if (error) {
    console.error("로그인 링크 보내기 실패:", error.status, error.code, error.message);
    redirect(error.status === 429 ? "/login?error=limit" : "/login?error=send");
  }
  redirect("/login?sent=1");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
