import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { PageHeader, Screen } from "@/components/page-header";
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

  const stats = [
    { label: "기록한 날", value: recordedDays },
    { label: "약 체크", value: medDays },
    { label: "몸이 안 좋은 날", value: notGoodDays },
  ];

  return (
    <Screen>
      <PageHeader title="월별 정리" />

      <div className="grid grid-cols-2 gap-md">
        <Link href="/monthly" className={buttonVariants({ variant: offset === 0 ? "default" : "outline", size: "sm" })}>
          이번 달
        </Link>
        <Link href="/monthly?m=-1" className={buttonVariants({ variant: offset === -1 ? "default" : "outline", size: "sm" })}>
          지난달
        </Link>
      </div>

      <h2 className="text-center text-headline font-bold">{title}</h2>

      {records.length === 0 ? (
        <EmptyState
          emoji="🗓️"
          text={offset === 0 ? "이번 달은 아직 기록이 없어요. 오늘 혈압부터 적어 볼까요?" : "이 달에는 기록이 없어요"}
          action={offset === 0 ? { href: "/record", label: "혈압 기록하기" } : undefined}
        />
      ) : (
        <>
          <section className="grid grid-cols-3 gap-sm text-center">
            {stats.map((st) => (
              <div key={st.label} className="flex flex-col justify-between gap-sm rounded-card border-2 border-border bg-surface p-md">
                <p className="text-caption text-muted-foreground">{st.label}</p>
                <p className="text-headline font-bold tabular-nums">{st.value}일</p>
              </div>
            ))}
          </section>

          <Card>
            <CardContent className="flex flex-col gap-sm">
              <BpChart points={points} labels={labels} />
              <ChartLegend />
              <p className="text-center text-caption text-muted-foreground">하루 평균 · 아래는 날짜(일)</p>
            </CardContent>
          </Card>

          <section className="rounded-card border-2 border-border bg-surface">
            <div className="grid grid-cols-3 border-b-2 border-border p-md font-bold">
              <span>날짜</span>
              <span>아침</span>
              <span>저녁</span>
            </div>
            {byDay
              .filter((d) => d.all)
              .map((d) => (
                <div key={d.day} className="grid grid-cols-3 border-b-2 border-border p-md tabular-nums last:border-0">
                  <span>{shortLabel(d.day)}</span>
                  <b>{d.morning ? `${d.morning.systolic}/${d.morning.diastolic}` : "—"}</b>
                  <b>{d.evening ? `${d.evening.systolic}/${d.evening.diastolic}` : "—"}</b>
                </div>
              ))}
          </section>
          <p className="-mt-md text-center text-caption text-muted-foreground">병원 갈 때 이 화면을 보여 주세요</p>
        </>
      )}
    </Screen>
  );
}
