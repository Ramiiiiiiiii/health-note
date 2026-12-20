// 알림 시간 규칙: "HH:MM", 30분 단위, 06:00~21:00 (DB 규칙과 같아요)
export const DEFAULT_REMIND_TIME = "10:00";
export const REMIND_TIME_RE = /^(0[6-9]|1\d|2[01]):(00|30)$/;
const MIN = 6 * 60;
const MAX = 21 * 60;

// "10:00" → "오전 10시", "13:30" → "오후 1시 30분"
export function formatRemindTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const half = h < 12 ? "오전" : "오후";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${half} ${hour}시${m ? ` ${m}분` : ""}`;
}

// 30분 당기기(-1) · 미루기(+1). 범위를 넘으면 그대로.
export function stepRemindTime(t: string, dir: 1 | -1) {
  const [h, m] = t.split(":").map(Number);
  const next = Math.min(MAX, Math.max(MIN, h * 60 + m + dir * 30));
  return `${String(Math.floor(next / 60)).padStart(2, "0")}:${String(next % 60).padStart(2, "0")}`;
}
export const isEarliest = (t: string) => t === "06:00";
export const isLatest = (t: string) => t === "21:00";
