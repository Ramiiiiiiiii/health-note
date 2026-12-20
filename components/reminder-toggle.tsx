"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Notice } from "@/components/notice";
import { BottomCTA } from "@/components/page-header";
import { getReminderTime, removeSubscription, saveSubscription, sendTestPush, setReminderTime } from "@/app/reminder/actions";
import { DEFAULT_REMIND_TIME, formatRemindTime, isEarliest, isLatest, stepRemindTime } from "@/lib/remind-time";

// 매일 알림 켜기 · 끄기 · 시간 고르기 · 시험 (이 휴대폰 기준). 시간은 30분 단위, 아침 6시~밤 9시.
type State = "loading" | "unsupported" | "blocked" | "off" | "on";

function toKey(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

async function registration() {
  return navigator.serviceWorker.register("/sw.js");
}

export function ReminderToggle() {
  const [state, setState] = useState<State>("loading");
  const [message, setMessage] = useState<{ tone: "error" | "done"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [time, setTime] = useState(DEFAULT_REMIND_TIME);
  const [savingTime, startSavingTime] = useTransition();

  useEffect(() => {
    // 어떤 휴대폰 브라우저(카톡 안 브라우저 등)는 확인이 끝나지 않아요. 5초 넘으면 "여기선 안 돼요"로 안내해요.
    const timer = setTimeout(() => setState((s) => (s === "loading" ? "unsupported" : s)), 5000);
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        setState("unsupported");
        return;
      }
      if (Notification.permission === "denied") {
        setState("blocked");
        return;
      }
      const reg = await registration();
      const sub = await reg.pushManager.getSubscription();
      const on = !!sub && Notification.permission === "granted";
      if (on) {
        const saved = await getReminderTime(sub.endpoint);
        if (saved) setTime(saved);
      }
      setState(on ? "on" : "off");
    })()
      .catch(() => setState("unsupported"))
      .finally(() => clearTimeout(timer));
    return () => clearTimeout(timer);
  }, []);

  function turnOn() {
    setMessage(null);
    startTransition(async () => {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "blocked" : "off");
        return;
      }
      const reg = await registration();
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: toKey(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!),
        }));
      const json = sub.toJSON();
      const r = await saveSubscription(
        {
          endpoint: sub.endpoint,
          p256dh: json.keys!.p256dh,
          auth: json.keys!.auth,
        },
        time,
      );
      if (r.ok) {
        setState("on");
        setMessage({ tone: "done", text: `알림을 켰어요. 매일 ${formatRemindTime(time)}에 알려 드릴게요.` });
      } else setMessage({ tone: "error", text: r.message });
    });
  }

  function turnOff() {
    setMessage(null);
    startTransition(async () => {
      const reg = await registration();
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await removeSubscription(sub.endpoint);
        await sub.unsubscribe();
      }
      setState("off");
      setMessage({ tone: "done", text: "알림을 껐어요." });
    });
  }

  // 30분 일찍(-1) · 늦게(+1). 켜져 있으면 바로 저장해요.
  function move(dir: 1 | -1) {
    const before = time;
    const next = stepRemindTime(time, dir);
    if (next === before) return;
    setTime(next);
    setMessage(null);
    if (state !== "on") return;
    startSavingTime(async () => {
      const sub = await (await registration()).pushManager.getSubscription();
      const r = sub ? await setReminderTime(sub.endpoint, next) : { ok: false as const, message: "먼저 알림을 켜 주세요." };
      if (r.ok) setMessage({ tone: "done", text: `${formatRemindTime(next)}${next.endsWith(":30") ? "으로" : "로"} 바꿨어요.` });
      else {
        setTime(before);
        setMessage({ tone: "error", text: r.message });
      }
    });
  }

  function test() {
    setMessage(null);
    startTransition(async () => {
      const sub = await (await registration()).pushManager.getSubscription();
      const r = sub ? await sendTestPush(sub.endpoint) : { ok: false as const, message: "먼저 알림을 켜 주세요." };
      setMessage(r.ok ? { tone: "done", text: "알림을 보냈어요. 휴대폰 위쪽을 확인해 보세요." } : { tone: "error", text: r.message });
    });
  }

  return (
    <div className="flex flex-col gap-md">
      <section className="rounded-card bg-surface p-lg">
        <p className="text-caption text-muted-foreground">
          {state === "on" ? "알림이 켜져 있어요" : state === "loading" ? "확인하고 있어요…" : "알림이 꺼져 있어요"}
        </p>
        <p className="mt-1 text-[44px] leading-tight font-bold tracking-[-0.03em] tabular-nums">{formatRemindTime(time)}</p>
        <p className="mt-sm text-body text-muted-foreground">매일 이 시간에 알려 드려요. 그날 이미 기록했으면 울리지 않아요.</p>

        {(state === "off" || state === "on") && (
          <div className="mt-lg grid grid-cols-2 gap-sm">
            <Button variant="outline" size="sm" onClick={() => move(-1)} disabled={savingTime || isEarliest(time)}>
              <ChevronLeft aria-hidden className="size-6" strokeWidth={2.4} />
              30분 일찍
            </Button>
            <Button variant="outline" size="sm" onClick={() => move(1)} disabled={savingTime || isLatest(time)}>
              30분 늦게
              <ChevronRight aria-hidden className="size-6" strokeWidth={2.4} />
            </Button>
          </div>
        )}
      </section>

      {state === "unsupported" && (
        <Notice tone="info">
          이 화면에서는 알림을 켤 수 없어요. 카카오톡 · 문자에서 연 화면이라면, 오른쪽 위 메뉴(⋮)에서 &lsquo;다른 브라우저로 열기&rsquo;를 눌러
          <b> Chrome</b>이나 <b>삼성 인터넷</b>으로 열어 주세요.
        </Notice>
      )}
      {state === "blocked" && (
        <Notice tone="error">
          알림이 막혀 있어요. 주소창 왼쪽 자물쇠 → 권한 → 알림을 &lsquo;허용&rsquo;으로 바꾼 뒤 다시 열어 주세요.
        </Notice>
      )}

      {message && <Notice tone={message.tone}>{message.text}</Notice>}

      <BottomCTA>
        {state === "off" && (
          <Button onClick={turnOn} disabled={pending}>
            {pending ? "켜는 중…" : "알림 켜기"}
          </Button>
        )}
        {state === "on" && (
          <>
            <Button onClick={test} disabled={pending}>
              {pending ? "보내는 중…" : "지금 시험해 보기"}
            </Button>
            <Button variant="ghost" size="sm" onClick={turnOff} disabled={pending}>
              알림 끄기
            </Button>
          </>
        )}
      </BottomCTA>
    </div>
  );
}
