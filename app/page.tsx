import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./login/actions";
import { kstDateKey, todayRange, weekRange } from "@/lib/time";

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
  if (!user) redirect("/login");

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

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">안녕하세요</h1>

      <section className={`rounded-2xl p-6 text-center ${doneToday ? "bg-green-50" : "bg-gray-100"}`}>
        <p className="text-3xl font-bold">{doneToday ? "오늘 기록 ✅" : "오늘 아직이에요"}</p>
        <p className="mt-2 text-xl">이번 주 {days.size}일 기록했어요</p>
      </section>

      <Link
        href="/record"
        className="rounded-2xl bg-black p-8 text-center text-3xl font-bold text-white"
      >
        혈압 기록
      </Link>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/history" className="rounded-2xl border-2 border-gray-300 p-5 text-center text-xl font-bold">
          이번 주 기록
        </Link>
        <Link href="/monthly" className="rounded-2xl border-2 border-gray-300 p-5 text-center text-xl font-bold">
          월별 정리
        </Link>
      </div>

      <p className="mt-auto text-center text-base text-gray-500">{user.email}</p>
      <form action={signOut}>
        <button
          type="submit"
          className="w-full rounded-xl border-2 border-gray-300 p-4 text-lg"
        >
          로그아웃
        </button>
      </form>
    </main>
  );
}
