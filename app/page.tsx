import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./login/actions";

export default function Home() {
  return (
    <Suspense>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">안녕하세요</h1>
      <p className="text-lg text-gray-600">{user.email}</p>

      <Link
        href="/record"
        className="rounded-2xl bg-black p-8 text-center text-3xl font-bold text-white"
      >
        혈압 기록
      </Link>

      <form action={signOut} className="mt-auto">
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
