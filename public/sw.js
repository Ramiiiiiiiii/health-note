// 내 건강 노트 — 알림을 받는 작은 일꾼(서비스 워커)
// 앱이 닫혀 있어도 휴대폰이 알림을 받아 보여 줘요.

self.addEventListener("push", (event) => {
  let data = { title: "혈압 잴 시간이에요 🩺", body: "눌러서 바로 기록해 주세요.", url: "/record" };
  try {
    data = { ...data, ...event.data.json() };
  } catch {}

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/badge-96.png",
      tag: "bp-remind",
      renotify: true, // 같은 알림이 와도 다시 소리 · 진동
      requireInteraction: true, // 누르거나 밀기 전까지 화면에 남겨요
      vibrate: [400, 150, 400, 150, 400],
      data: { url: data.url },
    }),
  );
});

// 알림을 누르면 앱의 기록 화면을 열어요 (이미 열려 있으면 그 창으로)
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if (w.url.startsWith(self.location.origin) && "focus" in w) {
          w.navigate(url);
          return w.focus();
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
