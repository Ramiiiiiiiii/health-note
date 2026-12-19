import { createClient } from "@supabase/supabase-js";
import { sendPush } from "@/lib/push";

// 매일 아침 10시(한국 시간)에 Supabase 예약 작업(pg_cron)이 이 주소를 불러요.
// 누가 받을지는 DB 함수가 정해요: 10시 전 X · 오늘 이미 받음 X · 오늘 이미 기록함 X.
// 그래서 여러 번 불려도 하루에 한 번만 가요.
export async function POST() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  );
  const secret = process.env.REMIND_SECRET!;

  const { data, error } = await supabase.rpc("claim_due_reminders", { p_secret: secret });
  if (error) {
    console.error("알림 대상 고르기 실패:", error.code, error.message);
    return Response.json({ ok: false }, { status: 500 });
  }

  const subs = (data ?? []) as { id: string; endpoint: string; p256dh: string; auth: string }[];
  const results = await Promise.all(subs.map((s) => sendPush(s)));
  await Promise.all(
    subs.map((s, i) =>
      results[i] === "gone" ? supabase.rpc("drop_push_subscription", { p_secret: secret, p_id: s.id }) : null,
    ),
  );

  const count = (r: string) => results.filter((x) => x === r).length;
  console.log(`10시 알림: 보냄 ${count("ok")} · 지움 ${count("gone")} · 실패 ${count("fail")}`);
  return Response.json({ ok: true, sent: count("ok"), gone: count("gone"), failed: count("fail") });
}
