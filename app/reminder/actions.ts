"use server";

import { createClient } from "@/lib/supabase/server";
import { sendPush } from "@/lib/push";

type Result = { ok: true } | { ok: false; message: string };

// 이 휴대폰(브라우저)의 알림 구독을 저장해요. 본인 것만 (RLS).
export async function saveSubscription(sub: { endpoint: string; p256dh: string; auth: string }): Promise<Result> {
  const supabase = await createClient();
  // 같은 휴대폰이 다시 켜면 예전 줄을 지우고 새로 넣어요.
  await supabase.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
  const { error } = await supabase.from("push_subscriptions").insert(sub);
  if (error) {
    console.error("알림 구독 저장 실패:", error.code, error.message);
    return { ok: false, message: "알림을 켜지 못했어요. 잠시 뒤 다시 눌러 주세요." };
  }
  return { ok: true };
}

export async function removeSubscription(endpoint: string): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint);
  if (error) {
    console.error("알림 구독 지우기 실패:", error.code, error.message);
    return { ok: false, message: "알림을 끄지 못했어요. 잠시 뒤 다시 눌러 주세요." };
  }
  return { ok: true };
}

// "지금 알림 받아 보기": 이 휴대폰으로 바로 한 번 보내요.
export async function sendTestPush(endpoint: string): Promise<Result> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth")
    .eq("endpoint", endpoint)
    .maybeSingle();
  if (!data) return { ok: false, message: "알림이 꺼져 있어요. 먼저 알림을 켜 주세요." };
  const r = await sendPush(data, {
    title: "알림이 잘 와요 ✅",
    body: "내일부터 매일 아침 10시에 이렇게 알려 드릴게요.",
    url: "/",
  });
  return r === "ok" ? { ok: true } : { ok: false, message: "알림을 보내지 못했어요. 잠시 뒤 다시 눌러 주세요." };
}
