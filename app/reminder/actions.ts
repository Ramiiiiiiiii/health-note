"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { sendPush } from "@/lib/push";
import { DEFAULT_REMIND_TIME, REMIND_TIME_RE as TIME_RE, formatRemindTime as formatTime } from "@/lib/remind-time";

type Result = { ok: true } | { ok: false; message: string };

// 이 휴대폰의 알림 시간을 읽어요. 없으면 null.
export async function getReminderTime(endpoint: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("push_subscriptions").select("remind_time").eq("endpoint", endpoint).maybeSingle();
  return data ? String(data.remind_time).slice(0, 5) : null;
}

// 이 휴대폰의 알림 시간을 바꿔요. 본인 것만 (RLS).
export async function setReminderTime(endpoint: string, time: string): Promise<Result> {
  if (!TIME_RE.test(time)) return { ok: false, message: "아침 6시부터 밤 9시 사이로 골라 주세요." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("push_subscriptions")
    .update({ remind_time: time })
    .eq("endpoint", endpoint)
    .select("id");
  if (error || !data?.length) {
    console.error("알림 시간 바꾸기 실패:", error?.code, error?.message);
    return { ok: false, message: "시간을 바꾸지 못했어요. 잠시 뒤 다시 눌러 주세요." };
  }
  revalidatePath("/");
  return { ok: true };
}

// 이 휴대폰(브라우저)의 알림 구독을 저장해요. 본인 것만 (RLS).
export async function saveSubscription(
  sub: { endpoint: string; p256dh: string; auth: string },
  time = DEFAULT_REMIND_TIME,
): Promise<Result> {
  const supabase = await createClient();
  // 같은 휴대폰이 다시 켜면 예전 줄을 지우고 새로 넣어요.
  await supabase.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
  const { error } = await supabase
    .from("push_subscriptions")
    .insert({ ...sub, remind_time: TIME_RE.test(time) ? time : DEFAULT_REMIND_TIME });
  if (error) {
    console.error("알림 구독 저장 실패:", error.code, error.message);
    return { ok: false, message: "알림을 켜지 못했어요. 잠시 뒤 다시 눌러 주세요." };
  }
  revalidatePath("/");
  return { ok: true };
}

export async function removeSubscription(endpoint: string): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint);
  if (error) {
    console.error("알림 구독 지우기 실패:", error.code, error.message);
    return { ok: false, message: "알림을 끄지 못했어요. 잠시 뒤 다시 눌러 주세요." };
  }
  revalidatePath("/");
  return { ok: true };
}

// "지금 알림 받아 보기": 이 휴대폰으로 바로 한 번 보내요.
export async function sendTestPush(endpoint: string): Promise<Result> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth, remind_time")
    .eq("endpoint", endpoint)
    .maybeSingle();
  if (!data) return { ok: false, message: "알림이 꺼져 있어요. 먼저 알림을 켜 주세요." };
  const r = await sendPush(data, {
    title: "알림이 잘 와요 ✅",
    body: `매일 ${formatTime(String(data.remind_time).slice(0, 5))}에 이렇게 알려 드릴게요.`,
    url: "/",
  });
  return r === "ok" ? { ok: true } : { ok: false, message: "알림을 보내지 못했어요. 잠시 뒤 다시 눌러 주세요." };
}
