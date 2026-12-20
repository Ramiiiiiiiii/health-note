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

// 입력 범위 (decisions 11번) — 기록하기와 같아요
const RANGE = { systolic: [60, 260], diastolic: [30, 160], pulse: [30, 200] } as const;
const ok = (n: number, [min, max]: readonly [number, number]) => Number.isInteger(n) && n >= min && n <= max;

/** 잘못 넣은 혈압 숫자 고치기 — RLS 때문에 본인 기록만 고쳐져요. 측정 시간 · 사진은 그대로 둬요 */
export async function updateRecord(
  id: string,
  input: { systolic: number; diastolic: number; pulse: number | null },
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "다시 로그인해 주세요." };

  const { systolic, diastolic, pulse } = input;
  if (!ok(systolic, RANGE.systolic) || !ok(diastolic, RANGE.diastolic) || (pulse !== null && !ok(pulse, RANGE.pulse))) {
    return { ok: false, message: "숫자를 다시 확인해 주세요." };
  }

  const { data, error } = await supabase
    .from("bp_records")
    .update({ systolic, diastolic, pulse })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) {
    console.error("고치기 실패:", error?.code, error?.message);
    return { ok: false, message: "고치지 못했어요. 다시 눌러 주세요." };
  }
  revalidatePath("/history");
  revalidatePath("/monthly");
  revalidatePath("/");
  return { ok: true };
}
