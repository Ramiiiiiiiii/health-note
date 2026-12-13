"use server";

import { createClient } from "@/lib/supabase/server";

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
}): Promise<SaveResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "다시 로그인해 주세요." };

  const { systolic, diastolic, pulse } = input;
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
    source: "keypad",
  });

  if (error) return { ok: false, message: "저장하지 못했어요. 다시 눌러 주세요." };
  return { ok: true };
}
