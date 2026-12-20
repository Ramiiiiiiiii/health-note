"use server";

import Anthropic from "@anthropic-ai/sdk";
import { betaStandardSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/beta/standard-schema";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// S9. 혈압계 화면 사진 → 숫자 읽기 (decisions 13 · 14번, PRD 원칙 5)
// 1) 사진을 본인만 보는 저장소(bp-photos/<user_id>/…)에 올리고
// 2) Claude에게 숫자를 읽게 한 뒤
// 3) 읽은 숫자 + 사진 위치를 돌려줘요. 저장은 사람이 "저장하기"를 눌러야 해요 (틀리면 고칠 수 있게).
// AI 키(ANTHROPIC_API_KEY)는 서버 환경 변수에서만 읽어요. 코드 · GitHub에는 없어요.

const Reading = z.object({
  readable: z.boolean().describe("혈압계 화면의 숫자를 확실히 읽었으면 true"),
  systolic: z.number().int().nullable().describe("SYS / 최고 혈압 (위 숫자)"),
  diastolic: z.number().int().nullable().describe("DIA / 최저 혈압 (아래 숫자)"),
  pulse: z.number().int().nullable().describe("PUL / 맥박, 안 보이면 null"),
});

const PROMPT = `이 사진은 가정용 자동 혈압계(예: 오므론 · 보령 BPM 642 등) 화면이에요.
화면의 7세그먼트 숫자에서 SYS(최고 · 위 숫자), DIA(최저 · 아래 숫자), PUL(맥박)을 읽어 주세요.
- 반사 · 각도 때문에 숫자 하나라도 확실하지 않으면 readable을 false로, 숫자는 null로 두세요. 추측하지 마세요.
- 날짜 · 시간 · 메모리 번호 같은 다른 숫자는 무시하세요.
- 혈압계 화면이 아니면 readable false.`;

export type PhotoResult =
  | { ok: true; systolic: number; diastolic: number; pulse: number | null; photoPath: string }
  | { ok: false; message: string; photoPath?: string };

const inRange = (n: number | null, min: number, max: number) => n !== null && n >= min && n <= max;

export async function readBloodPressurePhoto(form: FormData): Promise<PhotoResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "다시 로그인해 주세요." };

  const file = form.get("photo");
  if (!(file instanceof File) || file.type !== "image/jpeg" || file.size === 0 || file.size > 4 * 1024 * 1024) {
    return { ok: false, message: "사진을 다시 찍어 주세요." };
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY가 없어요");
    return { ok: false, message: "사진 읽기를 아직 준비 중이에요. 숫자로 눌러 주세요." };
  }

  const bytes = Buffer.from(await file.arrayBuffer());

  // 1) 원본 저장 (RLS: 내 폴더에만 올릴 수 있어요)
  const photoPath = `${user.id}/${crypto.randomUUID()}.jpg`;
  const { error: uploadError } = await supabase.storage
    .from("bp-photos")
    .upload(photoPath, bytes, { contentType: "image/jpeg" });
  if (uploadError) {
    console.error("사진 저장 실패:", uploadError.message);
    return { ok: false, message: "사진을 올리지 못했어요. 다시 찍어 주세요." };
  }

  // 2) 숫자 읽기
  try {
    const client = new Anthropic();
    const response = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default", // 드물게 AI가 거절하면 다른 모델이 이어서 읽어요
      output_config: { effort: "medium", format: betaStandardSchemaOutputFormat(Reading) },
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: "image/jpeg", data: bytes.toString("base64") } },
            { type: "text", text: PROMPT },
          ],
        },
      ],
    });

    const r = response.parsed_output;
    if (
      response.stop_reason === "refusal" ||
      !r ||
      !r.readable ||
      !inRange(r.systolic, 60, 260) ||
      !inRange(r.diastolic, 30, 160) ||
      r.systolic! <= r.diastolic!
    ) {
      return {
        ok: false,
        photoPath,
        message: "사진에서 숫자를 확실히 못 읽었어요. 빛이 비치지 않게 화면 정면에서 다시 찍거나, 숫자로 눌러 주세요.",
      };
    }
    return {
      ok: true,
      systolic: r.systolic!,
      diastolic: r.diastolic!,
      pulse: inRange(r.pulse, 30, 200) ? r.pulse : null,
      photoPath,
    };
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) console.error("AI 키가 맞지 않아요");
    else if (error instanceof Anthropic.RateLimitError) console.error("AI 요청이 너무 많아요");
    else if (error instanceof Anthropic.APIError) console.error(`AI 오류 ${error.status}:`, error.message);
    else console.error("사진 읽기 실패:", error);
    return { ok: false, photoPath, message: "지금은 사진을 읽지 못했어요. 숫자로 눌러 주세요." };
  }
}
