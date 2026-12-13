import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { kstDateKey, monthRange, period, shortLabel } from "@/lib/time";
import { BpChart, ChartLegend, type ChartPoint } from "@/components/bp-chart";

// S6. 월별 정리 — 진료 때 의사에게 보여 주는 화면 (decisions 10번)
// ?m=0 이번 달 지금까지(기본), ?m=-1 지난달

export default function MonthlyPage(props: PageProps<"/monthly">) {
  return (
    <Suspense>
      <MonthlyContent {...props} />
    </Suspense>
  );
}

async function MonthlyContent({ searchParams }: PageProps<"/monthly">) {
  await connection(); // 오늘 날짜를 쓰니까 미리 만들어 두지 말고 열 때마다 계산해요
  const params = await searchParams;
  const offset = params.m === "-1" ? -1 : 0;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const month = monthRange(offset);
  const range = [month.start.toISOString(), month.end.toISOString()] as const;
  const [bp, meds, conditions] = await Promise.all([
    supabase.from("bp_records").select("systolic, diastolic, measured_at")
      .gte("measured_at", range[0]).lt("measured_at", range[1]).order("measured_at"),
    supabase.from("med_checks").select("checked_at")
      .gte("checked_at", range[0]).lt("checked_at", range[1]),
    supabase.from("condition_logs").select("condition, logged_at")
      .gte("logged_at", range[0]).lt("logged_at", range[1]),
  ]);
  const records = bp.data ?? [];

  const avg = (rs: { systolic: number; diastolic: number }[]) =>
    rs.length === 0
      ? null
      : {
          systolic: Math.round(rs.reduce((s, r) => s + r.systolic, 0) / rs.length),
          diastolic: Math.round(rs.reduce((s, r) => s + r.diastolic, 0) / rs.length),
        };

  // 날짜마다 아침 · 저녁 평균 (decisions 7 · 21번)
  const byDay = month.days.map((day) => {
    const inDay = records.filter((r) => kstDateKey(new Date(r.measured_at)) === day);
    return {
      day,
      all: avg(inDay),
      morning: avg(inDay.filter((r) => period(new Date(r.measured_at)) === "morning")),
      evening: avg(inDay.filter((r) => period(new Date(r.measured_at)) === "evening")),
    };
  });
  const recordedDays = byDay.filter((d) => d.all).length;
  const medDays = new Set((meds.data ?? []).map((m) => kstDateKey(new Date(m.checked_at)))).size;
  const notGoodDays = new Set(
    (conditions.data ?? [])
      .filter((c) => c.condition !== "good")
      .map((c) => kstDateKey(new Date(c.logged_at))),
  ).size;

  const points: ChartPoint[] = byDay.map((d) => d.all);
  const labels = byDay.map((d) => String(Number(d.day.slice(8))));
  const title = offset === 0 ? `${month.month}월 지금까지` : `${month.year}년 ${month.month}월`;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">월별 정리</h1>
        <Link href="/" className="text-xl underline">처음으로</Link>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/monthly"
          className={`rounded-2xl p-4 text-center text-xl font-bold ${offset === 0 ? "bg-black text-white" : "border-2 border-gray-300"}`}
        >
          이번 달
        </Link>
        <Link
          href="/monthly?m=-1"
          className={`rounded-2xl p-4 text-center text-xl font-bold ${offset === -1 ? "bg-black text-white" : "border-2 border-gray-300"}`}
        >
          지난달
        </Link>
      </div>

      <h2 className="text-center text-4xl font-bold">{title}</h2>

      {records.length === 0 ? (
        <p className="rounded-2xl bg-gray-100 p-6 text-center text-2xl">아직 기록이 없어요</p>
      ) : (
        <>
          <section className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-gray-100 p-4">
              <p className="text-lg">기록한 날</p>
              <p className="text-4xl font-bold">{recordedDays}일</p>
            </div>
            <div className="rounded-2xl bg-gray-100 p-4">
              <p className="text-lg">약 체크</p>
              <p className="text-4xl font-bold">{medDays}일</p>
            </div>
            <div className="rounded-2xl bg-gray-100 p-4">
              <p className="text-lg">몸이 안 좋은 날</p>
              <p className="text-4xl font-bold">{notGoodDays}일</p>
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <BpChart points={points} labels={labels} />
            <ChartLegend />
            <p className="text-center text-base text-gray-500">하루 평균 · 아래는 날짜(일)</p>
          </section>

          <section className="rounded-2xl border-2 border-gray-200">
            <div className="grid grid-cols-3 border-b-2 border-gray-200 p-3 text-lg font-bold">
              <span>날짜</span>
              <span>아침</span>
              <span>저녁</span>
            </div>
            {byDay
              .filter((d) => d.all)
              .map((d) => (
                <div key={d.day} className="grid grid-cols-3 border-b border-gray-100 p-3 text-xl tabular-nums last:border-0">
                  <span className="text-lg">{shortLabel(d.day)}</span>
                  <span>{d.morning ? `${d.morning.systolic}/${d.morning.diastolic}` : "—"}</span>
                  <span>{d.evening ? `${d.evening.systolic}/${d.evening.diastolic}` : "—"}</span>
                </div>
              ))}
          </section>
        </>
      )}
    </main>
  );
}
