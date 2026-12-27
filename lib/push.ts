import "server-only";
import * as webpush from "web-push";

// 웹 푸시 보내기 (비밀 키는 서버 환경 변수에만 있어요 — .env.local · Vercel)
webpush.setVapidDetails(
  "https://health-note-plum.vercel.app",
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!,
);

export type Sub = { endpoint: string; p256dh: string; auth: string };

export const REMIND_MESSAGE = {
  title: "혈압 잴 시간이에요 🩺",
  body: "아침 혈압을 재고, 눌러서 바로 기록해 주세요.",
  url: "/record",
};

// 1시간 뒤에도 기록이 없을 때 한 번 더
export const REMIND_AGAIN_MESSAGE = {
  title: "아직 혈압을 안 쟀어요 🩺",
  body: "지금 재도 괜찮아요. 눌러서 바로 기록해 주세요.",
  url: "/record",
};

// 결과: "ok" 보냄 · "gone" 더 이상 못 받는 휴대폰(지워야 함) · "fail" 잠깐 실패
export async function sendPush(sub: Sub, message = REMIND_MESSAGE): Promise<"ok" | "gone" | "fail"> {
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      JSON.stringify(message),
      { TTL: 60 * 60 * 3, urgency: "high" },
    );
    return "ok";
  } catch (e) {
    const status = (e as { statusCode?: number }).statusCode;
    if (status === 404 || status === 410) return "gone";
    console.error("알림 보내기 실패:", status, (e as Error).message);
    return "fail";
  }
}
