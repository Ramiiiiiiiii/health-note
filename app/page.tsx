import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell, CalendarDays, Check, ChartLine } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./login/actions";
import { addDays, kstDateKey, kstHour, period, todayRange, weekRange } from "@/lib/time";
import { formatRemindTime } from "@/lib/remind-time";
import { Button, buttonVariants } from "@/components/ui/button";
import { BottomCTA, Screen } from "@/components/page-header";
import { ListRow, Panel } from "@/components/list-row";

export default function Home() {
  return (
    <Suspense>
      <HomeContent />
    </Suspense>
  );
}

const WEEKDAY = ["월", "화", "수", "목", "금", "토", "일"];

// "오늘 아침" · "어제 저녁" · "12월 18일 아침"
function whenLabel(d: Date, todayKey: string) {
  const key = kstDateKey(d);
  const p = period(d) === "morning" ? "아침" : "저녁";
  if (key === todayKey) return `오늘 ${p}`;
  if (key === addDays(todayKey, -1)) return `어제 ${p}`;
  const [, m, day] = key.split("-").map(Number);
  return `${m}월 ${day}일 ${p}`;
}

function greeting(now: Date) {
  const h = kstHour(now);
  if (h < 11) return "좋은 아침이에요";
  if (h < 17) return "좋은 오후예요";
  return "편안한 저녁이에요";
}

async function HomeContent() {
  await connection(); // 오늘 날짜를 쓰니까 미리 만들어 두지 말고 열 때마다 계산해요
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/welcome");

  const now = new Date();
  const week = weekRange(now);
  const today = todayRange(now);

  // 이번 주 기록한 날 · 가장 최근 혈압 · 오늘 약 · 알림 시간 (모두 본인 것만, RLS)
  const [{ data: weekRecords }, { data: last }, { data: medToday }, { data: subs }] = await Promise.all([
    supabase
      .from("bp_records")
      .select("measured_at")
      .gte("measured_at", week.start.toISOString())
      .lt("measured_at", week.end.toISOString()),
    supabase
      .from("bp_records")
      .select("systolic, diastolic, measured_at")
      .order("measured_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("med_checks")
      .select("id")
      .gte("checked_at", today.start.toISOString())
      .lt("checked_at", today.end.toISOString())
      .limit(1),
    supabase.from("push_subscriptions").select("remind_time").order("created_at", { ascending: false }).limit(1),
  ]);

  const days = new Set((weekRecords ?? []).map((r) => kstDateKey(new Date(r.measured_at))));
  const doneToday = days.has(today.key);
  const tookMedToday = (medToday ?? []).length > 0;
  const remind = subs?.[0]?.remind_time ? `매일 ${formatRemindTime(String(subs[0].remind_time).slice(0, 5))}` : "꺼져 있어요";

  // 카카오로 들어오면 이메일이 없어서 카카오 닉네임을 보여 줘요.
  const meta = user.user_metadata ?? {};
  const name: string | undefined = meta.name ?? meta.full_name ?? meta.nickname ?? meta.preferred_username;

  return (
    <Screen bottomCta>
      <header className="px-sm pt-xl pb-sm">
        <p className="text-body text-muted-foreground">
          {name ? `${name}님, ` : ""}
          {greeting(now)}
        </p>
        <h1 className="mt-1 text-headline font-bold">
          {doneToday ? (
            <>
              오늘 혈압 기록,
              <br />잘 끝내셨어요
            </>
          ) : (
            <>
              오늘 혈압을
              <br />
              아직 안 쟀어요
            </>
          )}
        </h1>
      </header>

      {/* 가장 최근 혈압 */}
      <Panel>
        {last ? (
          <>
            <p className="text-caption text-muted-foreground">
              {doneToday ? "오늘 잰 혈압" : "지난번 혈압"} · {whenLabel(new Date(last.measured_at), today.key)}
            </p>
            <p className="mt-1 flex items-baseline gap-sm">
              <span className="text-[56px] leading-tight font-bold tracking-[-0.035em] tabular-nums">
                {last.systolic} / {last.diastolic}
              </span>
              <span className="text-body font-medium text-muted-foreground">mmHg</span>
            </p>
          </>
        ) : (
          <>
            <p className="text-caption text-muted-foreground">아직 기록이 없어요</p>
            <p className="mt-1 text-title font-bold">아래 버튼으로 첫 혈압을 적어 볼까요?</p>
          </>
        )}
        {tookMedToday && (
          <span className="mt-md inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-md py-1.5 text-caption font-semibold text-primary-strong">
            <Check aria-hidden className="size-5" strokeWidth={2.6} />
            오늘 약도 챙겨 드셨어요
          </span>
        )}
      </Panel>

      {/* 이번 주: 요일마다 기록했으면 체크 */}
      <Panel>
        <p className="text-body">
          이번 주 <b>{days.size}일</b> 기록했어요
        </p>
        <ol className="mt-md flex justify-between" aria-label="이번 주 기록">
          {week.days.map((key, i) => {
            const isToday = key === today.key;
            const done = days.has(key);
            const future = key > today.key;
            return (
              <li key={key} className="flex flex-col items-center gap-sm">
                <span
                  className={`grid size-10 place-items-center rounded-full ${
                    done ? "bg-primary text-primary-foreground" : isToday ? "bg-surface ring-[3px] ring-primary ring-inset" : "bg-muted"
                  } ${future ? "opacity-50" : ""}`}
                >
                  {done && <Check aria-hidden className="size-5" strokeWidth={3} />}
                </span>
                <span className={`text-caption ${isToday ? "font-bold text-primary-strong" : "text-muted-foreground"}`}>
                  {isToday ? "오늘" : WEEKDAY[i]}
                  <span className="sr-only">{done ? " 기록함" : " 기록 없음"}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </Panel>

      <Panel className="py-sm">
        <ListRow href="/history" icon={ChartLine} label="이번 주 기록" />
        <ListRow href="/monthly" icon={CalendarDays} tint="green" label="월별 정리" />
        <ListRow href="/reminder" icon={Bell} tint="orange" label="혈압 알림" value={remind} />
      </Panel>

      <footer className="flex items-center justify-between px-sm pt-sm">
        <p className="text-caption text-muted-foreground">{user.email ?? (name ? `카카오 · ${name}` : "카카오로 로그인")}</p>
        <form action={signOut}>
          <Button type="submit" variant="ghost" size="sm">
            로그아웃
          </Button>
        </form>
      </footer>

      <BottomCTA>
        <Link href="/record" className={buttonVariants()}>
          {doneToday ? "한 번 더 기록하기" : "혈압 기록하기"}
        </Link>
      </BottomCTA>
    </Screen>
  );
}
