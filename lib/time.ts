// 한국 시간 기준 날짜 계산 (decisions 6 · 7 · 9 · 10번)
// 서버는 UTC로 돌아가므로, 한국 시간(UTC+9, 서머타임 없음)으로 바꿔서 센다.

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 한국 시간 기준 "YYYY-MM-DD" */
export function kstDateKey(d: Date): string {
  return new Date(d.getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
}

/** 한국 시간 기준 시(0–23) */
export function kstHour(d: Date): number {
  return new Date(d.getTime() + KST_OFFSET_MS).getUTCHours();
}

/** 낮 12시 전이면 아침, 12시부터 저녁 (decisions 7번) */
export function period(d: Date): "morning" | "evening" {
  return kstHour(d) < 12 ? "morning" : "evening";
}

/** 한국 날짜 "YYYY-MM-DD"의 0시를 실제 시각(Date)으로 */
export function kstMidnight(dateKey: string): Date {
  return new Date(new Date(`${dateKey}T00:00:00Z`).getTime() - KST_OFFSET_MS);
}

/** dateKey에 n일 더한 "YYYY-MM-DD" */
export function addDays(dateKey: string, n: number): string {
  const d = new Date(`${dateKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** 오늘(한국) 범위 [시작, 끝) */
export function todayRange(now = new Date()) {
  const key = kstDateKey(now);
  return { key, start: kstMidnight(key), end: kstMidnight(addDays(key, 1)) };
}

/** 이번 주(월~일, 한국) 날짜 7개와 범위 (decisions 9번) */
export function weekRange(now = new Date()) {
  const today = kstDateKey(now);
  const dow = new Date(`${today}T00:00:00Z`).getUTCDay(); // 0=일
  const monday = addDays(today, dow === 0 ? -6 : 1 - dow);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  return { days, start: kstMidnight(monday), end: kstMidnight(addDays(monday, 7)) };
}

/** 어떤 달(한국)의 날짜들과 범위. offset 0 = 이번 달, -1 = 지난달 (decisions 10번) */
export function monthRange(offset: number, now = new Date()) {
  const [y, m] = kstDateKey(now).split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1 + offset, 1));
  const next = new Date(Date.UTC(y, m + offset, 1));
  const firstKey = first.toISOString().slice(0, 10);
  const nextKey = next.toISOString().slice(0, 10);
  const days: string[] = [];
  for (let k = firstKey; k < nextKey; k = addDays(k, 1)) days.push(k);
  return {
    year: first.getUTCFullYear(),
    month: first.getUTCMonth() + 1,
    days,
    start: kstMidnight(firstKey),
    end: kstMidnight(nextKey),
  };
}

const WEEKDAY = ["일", "월", "화", "수", "목", "금", "토"];

/** "12/13 (일)" 형태 */
export function shortLabel(dateKey: string): string {
  const d = new Date(`${dateKey}T00:00:00Z`);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()} (${WEEKDAY[d.getUTCDay()]})`;
}
