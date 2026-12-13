"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** 잘못 넣은 혈압 기록 지우기 — RLS 때문에 본인 기록만 지워져요 (decisions 5번) */
export async function deleteRecord(id: string): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const { error } = await supabase.from("bp_records").delete().eq("id", id);
  if (error) {
    console.error("지우기 실패:", error.code, error.message);
    return { ok: false };
  }
  revalidatePath("/history");
  revalidatePath("/");
  return { ok: true };
}
