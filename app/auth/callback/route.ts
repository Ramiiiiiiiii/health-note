import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// 메일 속 로그인 링크를 누르면 여기로 와요. 로그인을 마치고 홈으로 보내요.
// - code: 같은 브라우저에서 링크를 연 경우
// - token_hash: 메일 템플릿을 바꿔 다른 브라우저에서 열어도 되게 한 경우
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/`);
    console.error("로그인 링크 확인 실패(code):", error.status, error.code, error.message);
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (!error) return NextResponse.redirect(`${origin}/`);
    console.error("로그인 링크 확인 실패(token):", error.status, error.code, error.message);
  }

  return NextResponse.redirect(`${origin}/login?error=link`);
}
