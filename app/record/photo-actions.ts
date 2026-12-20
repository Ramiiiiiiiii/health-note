"use server";

import { createClient } from "@/lib/supabase/server";

// S9 (무료판, 12/20 사용자 결정): 혈압계 화면 사진을 기록과 함께 저장만 해요. 숫자는 버튼으로 넣어요.
// 사진은 본인만 보는 비공개 저장소(bp-photos/<user_id>/…)에 두고, 기록에 위치(photo_path)를 붙여요 (decisions 14번, PRD 원칙 5).
// AI로 숫자 읽기는 쓰지 않아요 (사용료가 들어서).

export type PhotoResult = { ok: true; photoPath: string } | { ok: false; message: string };

export async function uploadBloodPressurePhoto(form: FormData): Promise<PhotoResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "다시 로그인해 주세요." };

  const file = form.get("photo");
  if (!(file instanceof File) || file.type !== "image/jpeg" || file.size === 0 || file.size > 4 * 1024 * 1024) {
    return { ok: false, message: "사진을 다시 찍어 주세요." };
  }

  // RLS: 내 폴더에만 올릴 수 있어요
  const photoPath = `${user.id}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage
    .from("bp-photos")
    .upload(photoPath, Buffer.from(await file.arrayBuffer()), { contentType: "image/jpeg" });
  if (error) {
    console.error("사진 저장 실패:", error.message);
    return { ok: false, message: "사진을 올리지 못했어요. 다시 찍거나, 숫자만 눌러 주세요." };
  }
  return { ok: true, photoPath };
}
