"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/notice";
import { getReminderTime, removeSubscription, saveSubscription, sendTestPush, setReminderTime } from "@/app/reminder/actions";
import { DEFAULT_REMIND_TIME, formatRemindTime } from "@/lib/remind-time";

// 고를 수 있는 시: 오전 6~11시, 오후 12~9시 (DB 규칙: 06:00~21:00)
const AM_HOURS = [6, 7, 8, 9, 10, 11];
const PM_HOURS = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

// 매일 알림 켜기 · 끄기 · 시간 고르기 · 시험 (이 휴대폰 기준). 오전/오후 → 시 → 정각/30분 순서로 눌러 골라요.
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

  // 고른 시간으로 바꿔요. 켜져 있으면 바로 저장해요.
  function pick(next: string) {
    const before = time;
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

  const [hh, mm] = time.split(":").map(Number);
  const [half, setHalf] = useState<"am" | "pm">(hh < 12 ? "am" : "pm");
  useEffect(() => setHalf(hh < 12 ? "am" : "pm"), [hh]);
  const hours = half === "am" ? AM_HOURS : PM_HOURS;
  const choose = (h: number, m: number) => pick(`${String(h).padStart(2, "0")}:${m === 30 && h < 21 ? "30" : "00"}`);
  const canPick = state === "off" || state === "on";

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
      <section className="flex flex-col gap-md rounded-card bg-surface p-lg">
        <div>
          <p className="text-caption text-muted-foreground">
            {state === "on" ? "안 재면 1시간 뒤에 또 알려 드려요" : state === "loading" ? "확인하고 있어요…" : "알림이 꺼져 있어요"}
          </p>
          <p className="text-[40px] leading-tight font-bold tracking-[-0.03em] tabular-nums">{formatRemindTime(time)}</p>
        </div>

        {canPick && (
          <>
            {/* 1. 오전 / 오후 */}
            <div className="grid grid-cols-2 gap-1 rounded-button bg-muted p-1" role="tablist" aria-label="오전 오후">
              {(["am", "pm"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={half === v}
                  onClick={() => setHalf(v)}
                  className={`min-h-12 rounded-[12px] text-body ${half === v ? "bg-surface font-bold shadow-sm" : "font-medium text-muted-foreground"}`}
                >
                  {v === "am" ? "오전" : "오후"}
                </button>
              ))}
            </div>

            {/* 2. 몇 시 */}
            <div className="grid grid-cols-4 gap-sm" aria-label="시">
              {hours.map((h) => {
                const on = h === hh;
                return (
                  <button
                    key={h}
                    type="button"
                    aria-pressed={on}
                    disabled={savingTime}
                    onClick={() => choose(h, mm)}
                    className={`min-h-12 rounded-[12px] text-body tabular-nums ${on ? "bg-primary font-bold text-primary-foreground" : "bg-muted font-medium"}`}
                  >
                    {h % 12 === 0 ? 12 : h % 12}시
                  </button>
                );
              })}
            </div>

            {/* 3. 정각 / 30분 */}
            <div className="grid grid-cols-2 gap-sm" aria-label="분">
              {[0, 30].map((m) => {
                const on = m === mm;
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={on}
                    disabled={savingTime || (m === 30 && hh >= 21)}
                    onClick={() => choose(hh, m)}
                    className={`min-h-12 rounded-[12px] text-body disabled:opacity-40 ${on ? "bg-primary-soft font-bold text-primary-strong" : "bg-muted font-medium"}`}
                  >
                    {m === 0 ? "정각" : "30분"}
                  </button>
                );
              })}
            </div>
          </>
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

      {state === "off" && (
        <Button onClick={turnOn} disabled={pending}>
          {pending ? "켜는 중…" : "알림 켜기"}
        </Button>
      )}
      {state === "on" && (
        <div className="grid grid-cols-2 gap-sm">
          <Button variant="outline" size="sm" onClick={test} disabled={pending}>
            {pending ? "보내는 중…" : "시험해 보기"}
          </Button>
          <Button variant="ghost" size="sm" className="bg-muted text-foreground" onClick={turnOff} disabled={pending}>
            알림 끄기
          </Button>
        </div>
      )}
    </div>
  );
}
