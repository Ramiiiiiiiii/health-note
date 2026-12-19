import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// 모든 화면 요청 전에 서버에서 실행돼요.
// 1) 로그인 정보를 새로 고치고 2) 로그인 안 한 사람은 /welcome 또는 /login으로 보내요.
// /api/remind는 예약 작업이 부르는 주소 (안에서 비밀 문장으로 확인), sw.js · manifest는 알림 · 홈 화면용 파일
const PUBLIC_PATHS = ["/login", "/auth", "/welcome", "/api/remind", "/sw.js", "/manifest.webmanifest"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isPublic = PUBLIC_PATHS.some((p) =>
    request.nextUrl.pathname.startsWith(p),
  );

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    // 첫 화면으로 들어오면 소개(랜딩)를, 다른 화면이면 로그인을 보여 줘요.
    url.pathname = request.nextUrl.pathname === "/" ? "/welcome" : "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    // 이미지 · 스타일 같은 파일은 건너뛰어요.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
