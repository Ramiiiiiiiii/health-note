import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { kstDateKey, period, shortLabel, weekRange } from "@/lib/time";
import { BpChart, ChartLegend, type ChartPoint } from "@/components/bp-chart";
import { DeleteButton } from "./delete-button";

const CONDITION_EMOJI: Record<string, string> = { good: "😊", dizzy: "😵", uncomfortable: "🤕" };
const WEEKDAY = ["월", "화", "수", "목", "금", "토", "일"];

export default function HistoryPage() {
  return (
    <Suspense>
      <HistoryContent />
    </Suspense>
  );
}

async function HistoryContent() {
  await connection(); // 오늘 날짜를 쓰니까 미리 만들어 두지 말고 열 때마다 계산해요
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // 이번 주(월–일, 한국 시간) 기록을 한 번에 읽어요 (decisions 9번)
  const week = weekRange();
  const range = [week.start.toISOString(), week.end.toISOString()] as const;
  const [bp, meds, conditions] = await Promise.all([
    supabase.from("bp_records").select("id, systolic, diastolic, pulse, measured_at")
      .gte("measured_at", range[0]).lt("measured_at", range[1]).order("measured_at"),
    supabase.from("med_checks").select("checked_at")
      .gte("checked_at", range[0]).lt("checked_at", range[1]),
    supabase.from("condition_logs").select("condition, logged_at")
      .gte("logged_at", range[0]).lt("logged_at", range[1]).order("logged_at"),
  ]);
  const records = bp.data ?? [];

  // 날짜 · 아침/저녁 칸마다 묶기. 같은 칸에 여러 번이면 평균 (decisions 21번)
  const slots = week.days.flatMap((day) => (["morning", "evening"] as const).map((p) => ({ day, p })));
  const points: ChartPoint[] = slots.map(({ day, p }) => {
    const inSlot = records.filter((r) => {
      const t = new Date(r.measured_at);
      return kstDateKey(t) === day && period(t) === p;
    });
    if (inSlot.length === 0) return null;
    const avg = (k: "systolic" | "diastolic") =>
      Math.round(inSlot.reduce((s, r) => s + r[k], 0) / inSlot.length);
    return { systolic: avg("systolic"), diastolic: avg("diastolic") };
  });
  const labels = slots.map(({ p }, i) => (p === "morning" ? WEEKDAY[Math.floor(i / 2)] : ""));

  const medDays = new Map<string, number>();
  for (const m of meds.data ?? []) {
    const k = kstDateKey(new Date(m.checked_at));
    medDays.set(k, (medDays.get(k) ?? 0) + 1);
  }
  const condDays = new Map<string, string[]>();
  for (const c of conditions.data ?? []) {
    const k = kstDateKey(new Date(c.logged_at));
    condDays.set(k, [...(condDays.get(k) ?? []), CONDITION_EMOJI[c.condition] ?? ""]);
  }

  const time = (iso: string) =>
    new Date(iso).toLocaleTimeString("ko-KR", { timeZone: "Asia/Seoul", hour: "numeric", minute: "2-digit" });

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">이번 주 기록</h1>
        <Link href="/" className="text-xl underline">처음으로</Link>
      </div>

      {records.length === 0 ? (
        <p className="rounded-2xl bg-gray-100 p-6 text-center text-2xl">이번 주는 아직 기록이 없어요</p>
      ) : (
        <section className="flex flex-col gap-2">
          <BpChart points={points} labels={labels} />
          <ChartLegend />
          <p className="text-center text-base text-gray-500">하루에 점 두 개: 왼쪽 아침 · 오른쪽 저녁</p>
        </section>
      )}

      <section className="flex flex-col divide-y divide-gray-200 rounded-2xl border-2 border-gray-200">
        {week.days.map((day, i) => {
          const am = points[i * 2];
          const pm = points[i * 2 + 1];
          return (
            <div key={day} className="flex items-center justify-between gap-2 p-4 text-lg">
              <span className="w-24 font-semibold">{shortLabel(day)}</span>
              <span className="flex-1 tabular-nums">
                {am || pm ? (
                  <>
                    {am ? `아침 ${am.systolic}/${am.diastolic}` : ""}
                    {am && pm ? <br /> : null}
                    {pm ? `저녁 ${pm.systolic}/${pm.diastolic}` : ""}
                  </>
                ) : (
                  <span className="text-gray-400">—</span>
                )}
              </span>
              <span className="text-right">
                {medDays.get(day) ? "💊".repeat(Math.min(medDays.get(day)!, 2)) : ""}
                {(condDays.get(day) ?? []).join("")}
              </span>
            </div>
          );
        })}
      </section>

      {records.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-2xl font-bold">잘못 넣은 기록 지우기</h2>
          {[...records].reverse().map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 rounded-2xl bg-gray-50 p-4">
              <span className="text-lg tabular-nums">
                {shortLabel(kstDateKey(new Date(r.measured_at)))} {time(r.measured_at)}
                <br />
                <b className="text-xl">{r.systolic}/{r.diastolic}</b>
                {r.pulse ? ` · 맥박 ${r.pulse}` : ""}
              </span>
              <DeleteButton id={r.id} />
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
