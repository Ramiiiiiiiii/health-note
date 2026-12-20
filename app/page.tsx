import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./login/actions";
import { kstDateKey, todayRange, weekRange } from "@/lib/time";
import { Button, buttonVariants } from "@/components/ui/button";
import { Screen } from "@/components/page-header";
import { ReminderToggle } from "@/components/reminder-toggle";

export default function Home() {
  return (
    <Suspense>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  await connection(); // 오늘 날짜를 쓰니까 미리 만들어 두지 말고 열 때마다 계산해요
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/welcome");

  // 오늘(한국 0–24시) · 이번 주(월–일) 혈압 기록한 날 세기 (decisions 6 · 8 · 9번)
  const week = weekRange();
  const today = todayRange();
  const { data: records } = await supabase
    .from("bp_records")
    .select("measured_at")
    .gte("measured_at", week.start.toISOString())
    .lt("measured_at", week.end.toISOString());
  const days = new Set((records ?? []).map((r) => kstDateKey(new Date(r.measured_at))));
  const doneToday = days.has(today.key);
  // 카카오로 들어오면 이메일이 없어서 카카오 닉네임을 보여 줘요.
  const meta = user.user_metadata ?? {};
  const name: string | undefined = meta.name ?? meta.full_name ?? meta.nickname ?? meta.preferred_username;

  return (
    <Screen>
      <header>
        <p className="text-caption text-muted-foreground">내 건강 노트</p>
        <h1 className="text-headline font-bold">{name ? `${name}님, 안녕하세요` : "안녕하세요"}</h1>
      </header>

      <section
        className={`flex flex-col items-center gap-sm rounded-card border-2 p-lg text-center ${
          doneToday ? "border-transparent bg-primary-soft" : "border-border bg-surface"
        }`}
      >
        <p className={`text-headline font-bold ${doneToday ? "text-primary-strong" : ""}`}>
          {doneToday ? "오늘 기록 ✅" : "오늘 아직이에요"}
        </p>
        <p className="text-body">
          {doneToday ? "잘하셨어요! " : "아침이나 저녁에 한 번 재 볼까요? "}
          이번 주 <b>{days.size}일</b> 기록했어요
        </p>
      </section>

      <Link href="/record" className={buttonVariants({ size: "lg" })}>
        혈압 기록하기
      </Link>

      <div className="grid grid-cols-2 gap-md">
        <Link href="/history" className={buttonVariants({ variant: "outline" })}>
          이번 주 기록
        </Link>
        <Link href="/monthly" className={buttonVariants({ variant: "outline" })}>
          월별 정리
        </Link>
      </div>

      <ReminderToggle />

      <footer className="mt-auto flex flex-col items-center gap-sm">
        <p className="text-caption text-muted-foreground">{user.email ?? (name ? `카카오 · ${name}` : "카카오로 로그인")}</p>
        <form action={signOut} className="w-full">
          <Button type="submit" variant="ghost" size="sm" className="w-full">
            로그아웃
          </Button>
        </form>
      </footer>
    </Screen>
  );
}
