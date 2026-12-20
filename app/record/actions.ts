"use server";

import { createClient } from "@/lib/supabase/server";
import { period, todayRange } from "@/lib/time";

// 입력 범위 (decisions 11번). 판단이 아니라 잘못 누른 숫자를 걸러 내는 용도예요.
const RANGE = {
  systolic: [60, 260],
  diastolic: [30, 160],
  pulse: [30, 200],
} as const;

function inRange(n: number, [min, max]: readonly [number, number]) {
  return Number.isInteger(n) && n >= min && n <= max;
}

export type SaveResult = { ok: true } | { ok: false; message: string };

export async function saveBloodPressure(input: {
  systolic: number;
  diastolic: number;
  pulse: number | null;
  photoPath?: string | null; // 사진으로 읽었으면 원본 위치 (S9)
}): Promise<SaveResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "다시 로그인해 주세요." };

  const { systolic, diastolic, pulse } = input;
  const photoPath = input.photoPath ?? null;
  if (photoPath !== null && !/^[0-9a-f-]+\/[0-9a-f-]+\.jpg$/.test(photoPath)) {
    return { ok: false, message: "사진을 다시 찍어 주세요." };
  }
  if (
    !inRange(systolic, RANGE.systolic) ||
    !inRange(diastolic, RANGE.diastolic) ||
    (pulse !== null && !inRange(pulse, RANGE.pulse))
  ) {
    return { ok: false, message: "숫자를 다시 확인해 주세요." };
  }

  // 측정 시간은 DB가 저장 시각(now())으로 붙여요.
  const { error } = await supabase.from("bp_records").insert({
    user_id: user.id,
    systolic,
    diastolic,
    pulse,
    source: photoPath ? "photo" : "keypad",
    photo_path: photoPath && photoPath.startsWith(`${user.id}/`) ? photoPath : null,
  });

  if (error) {
    console.error("저장 실패:", error.code, error.message);
    return { ok: false, message: "저장하지 못했어요. 다시 눌러 주세요." };
  }
  return { ok: true };
}

// ── S3. 약 먹었어요 + 몸 상태 ──────────────────────────────

/** "약 먹었어요" — 같은 날 같은 때(아침/저녁)에 이미 눌렀으면 한 번 더 만들지 않아요 (decisions 7 · 15번) */
export async function checkMedicine(): Promise<SaveResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "다시 로그인해 주세요." };

  const now = new Date();
  const { start, end } = todayRange(now);
  const { data: today, error: readError } = await supabase
    .from("med_checks")
    .select("checked_at")
    .gte("checked_at", start.toISOString())
    .lt("checked_at", end.toISOString());
  if (readError) {
    console.error("읽기 실패:", readError.code, readError.message);
    return { ok: false, message: "저장하지 못했어요. 다시 눌러 주세요." };
  }

  const already = (today ?? []).some((r) => period(new Date(r.checked_at)) === period(now));
  if (already) return { ok: true };

  const { error } = await supabase.from("med_checks").insert({ user_id: user.id });
  if (error) {
    console.error("저장 실패:", error.code, error.message);
    return { ok: false, message: "저장하지 못했어요. 다시 눌러 주세요." };
  }
  return { ok: true };
}

const CONDITIONS = ["good", "dizzy", "uncomfortable"] as const;
export type Condition = (typeof CONDITIONS)[number];

/** 몸 상태 한 줄 — 셋 중 하나만 받아요 (decisions 16번) */
export async function logCondition(condition: Condition): Promise<SaveResult> {
  if (!CONDITIONS.includes(condition)) return { ok: false, message: "다시 골라 주세요." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "다시 로그인해 주세요." };

  const { error } = await supabase.from("condition_logs").insert({ user_id: user.id, condition });
  if (error) {
    console.error("저장 실패:", error.code, error.message);
    return { ok: false, message: "저장하지 못했어요. 다시 눌러 주세요." };
  }
  return { ok: true };
}
