import { connection } from "next/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { kstDateKey, period, shortLabel, weekRange } from "@/lib/time";
import { BpChart, ChartLegend, type ChartPoint } from "@/components/bp-chart";
import { DeleteButton } from "./delete-button";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { PageHeader, Screen } from "@/components/page-header";
import { Camera, NotebookPen, Pill } from "lucide-react";

const CONDITION_LABEL: Record<string, string> = { good: "괜찮음", dizzy: "어지러움", uncomfortable: "불편함" };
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
    supabase.from("bp_records").select("id, systolic, diastolic, pulse, measured_at, photo_path")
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
    condDays.set(k, [...(condDays.get(k) ?? []), CONDITION_LABEL[c.condition] ?? ""]);
  }

  // 사진이 있는 기록은 본인만 10분 동안 열 수 있는 주소를 만들어요 (S9, PRD 원칙 5)
  const paths = records.map((r) => r.photo_path).filter((p): p is string => !!p);
  const photoUrls = new Map<string, string>();
  if (paths.length > 0) {
    const { data } = await supabase.storage.from("bp-photos").createSignedUrls(paths, 600);
    for (const d of data ?? []) if (d.path && d.signedUrl) photoUrls.set(d.path, d.signedUrl);
  }

  const time = (iso: string) =>
    new Date(iso).toLocaleTimeString("ko-KR", { timeZone: "Asia/Seoul", hour: "numeric", minute: "2-digit" });

  return (
    <Screen>
      <PageHeader title="이번 주 기록" />

      {records.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          text="이번 주는 아직 기록이 없어요. 오늘 혈압부터 적어 볼까요?"
          action={{ href: "/record", label: "혈압 기록하기" }}
        />
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-sm">
            <BpChart points={points} labels={labels} />
            <ChartLegend />
            <p className="text-caption text-muted-foreground">하루에 점 두 개: 왼쪽 아침 · 오른쪽 저녁</p>
          </CardContent>
        </Card>
      )}

      <section className="flex flex-col divide-y divide-border rounded-card bg-surface px-lg py-sm">
        {week.days.map((day, i) => {
          const am = points[i * 2];
          const pm = points[i * 2 + 1];
          return (
            <div key={day} className="flex items-center justify-between gap-sm py-md">
              <span className="w-24 shrink-0 font-semibold">{shortLabel(day)}</span>
              <span className="flex-1 tabular-nums">
                {am || pm ? (
                  <>
                    {am ? <span className="block">아침 <b>{am.systolic}/{am.diastolic}</b></span> : null}
                    {pm ? <span className="block">저녁 <b>{pm.systolic}/{pm.diastolic}</b></span> : null}
                  </>
                ) : (
                  <span className="text-muted-foreground">기록 없음</span>
                )}
              </span>
              <span className="flex flex-col items-end gap-1 text-caption">
                {medDays.get(day) ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-primary-strong">
                    <Pill aria-hidden className="size-5" strokeWidth={2.2} />약
                  </span>
                ) : null}
                {(condDays.get(day) ?? []).length > 0 && (
                  <span className={condDays.get(day)!.some((c) => c !== "괜찮음") ? "font-semibold text-danger" : "text-muted-foreground"}>
                    {[...new Set(condDays.get(day))].join(" · ")}
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </section>
      <p className="-mt-sm px-sm text-caption text-muted-foreground">오른쪽: 약 먹은 날 · 그날 몸 상태</p>

      {records.length > 0 && (
        <section className="flex flex-col gap-md">
          <h2 className="px-sm pt-md text-title font-bold">기록 고치기 · 지우기</h2>
          {[...records].reverse().map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-md rounded-card bg-surface p-lg">
              <span className="tabular-nums">
                <span className="block text-caption text-muted-foreground">
                  {shortLabel(kstDateKey(new Date(r.measured_at)))} {time(r.measured_at)}
                </span>
                <b className="text-title">{r.systolic}/{r.diastolic}</b>
                {r.pulse ? ` · 맥박 ${r.pulse}` : ""}
                {r.photo_path && photoUrls.get(r.photo_path) && (
                  <a
                    href={photoUrls.get(r.photo_path)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 flex min-h-tap w-fit items-center gap-1 text-body font-semibold text-primary-strong"
                  >
                    <Camera aria-hidden className="size-5" strokeWidth={2.2} />
                    사진 보기
                  </a>
                )}
              </span>
              <div className="flex shrink-0 flex-col gap-sm">
                <Link href={`/history/${r.id}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                  고치기
                </Link>
                <DeleteButton id={r.id} />
              </div>
            </div>
          ))}
        </section>
      )}
    </Screen>
  );
}
