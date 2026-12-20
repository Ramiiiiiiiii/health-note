"use client";

import { useRef, useState, useTransition } from "react";
import { saveBloodPressure } from "./actions";
import { updateRecord } from "../history/actions";
import { useRouter } from "next/navigation";
import { uploadBloodPressurePhoto } from "./photo-actions";
import { AfterSave } from "./after-save";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/notice";
import { BackLink } from "@/components/page-header";
import { Camera, CircleCheck, Delete } from "lucide-react";

type Step = "systolic" | "diastolic" | "pulse" | "confirm" | "saved";

const LABEL: Record<"systolic" | "diastolic" | "pulse", string> = {
  systolic: "위 숫자",
  diastolic: "아래 숫자",
  pulse: "맥박",
};

// 받침에 맞는 조사 (맥박을 · 위 숫자를)
const OBJ: Record<keyof typeof LABEL, string> = { systolic: "위 숫자를", diastolic: "아래 숫자를", pulse: "맥박을" };
const SUBJ: Record<keyof typeof LABEL, string> = { systolic: "위 숫자가", diastolic: "아래 숫자가", pulse: "맥박이" };

const RANGE = {
  systolic: [60, 260],
  diastolic: [30, 160],
  pulse: [30, 200],
} as const;

// 휴대폰 사진(수 MB)을 긴 쪽 1600px JPEG로 줄여요. 서버로 빨리 보내고, 숫자를 알아보기에는 충분해요.
async function shrink(file: File): Promise<Blob> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("사진 변환 실패"))), "image/jpeg", 0.85),
  );
}

// edit가 있으면 "고치기" 모드: 사진 버튼 없이 숫자만 다시 누르고, 저장하면 이번 주 기록으로 돌아가요
export type EditTarget = { id: string; systolic: number; diastolic: number; pulse: number | null; when: string };

export function Keypad({ edit }: { edit?: EditTarget } = {}) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("systolic");
  const [value, setValue] = useState("");
  const [values, setValues] = useState<{
    systolic?: number;
    diastolic?: number;
    pulse?: number | null;
  }>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  // S9: 혈압계 사진 함께 저장. path = 저장소 위치, preview = 이 휴대폰에서만 보는 미리보기
  const [photo, setPhoto] = useState<{ path: string | null; preview: string } | null>(null);
  const [reading, startReading] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setMessage(null);
    const preview = URL.createObjectURL(file);
    setPhoto({ path: null, preview });
    startReading(async () => {
      try {
        const form = new FormData();
        form.append("photo", new File([await shrink(file)], "bp.jpg", { type: "image/jpeg" }));
        const r = await uploadBloodPressurePhoto(form);
        if (r.ok) setPhoto({ path: r.photoPath, preview });
        else {
          setPhoto(null);
          setMessage(r.message);
        }
      } catch {
        setPhoto(null);
        setMessage("사진을 올리지 못했어요. 다시 찍거나, 숫자만 눌러 주세요.");
      }
    });
  }

  function press(d: string) {
    setMessage(null);
    setValue((v) => (v.length >= 3 ? v : v + d));
  }

  function next() {
    if (step === "confirm" || step === "saved") return;
    const n = Number(value);
    const [min, max] = RANGE[step];
    if (!value || n < min || n > max) {
      setMessage(`${SUBJ[step]} 너무 크거나 작아요. 혈압계 숫자를 다시 보고 눌러 주세요.`);
      return;
    }
    setValues((s) => ({ ...s, [step]: n }));
    setValue("");
    setStep(step === "systolic" ? "diastolic" : step === "diastolic" ? "pulse" : "confirm");
  }

  function skipPulse() {
    setValues((s) => ({ ...s, pulse: null }));
    setValue("");
    setMessage(null);
    setStep("confirm");
  }

  function save() {
    if (edit) {
      startTransition(async () => {
        const result = await updateRecord(edit.id, {
          systolic: values.systolic!,
          diastolic: values.diastolic!,
          pulse: values.pulse ?? null,
        });
        if (result.ok) router.push("/history");
        else setMessage(result.message);
      });
      return;
    }
    startTransition(async () => {
      const result = await saveBloodPressure({
        systolic: values.systolic!,
        diastolic: values.diastolic!,
        pulse: values.pulse ?? null,
        photoPath: photo?.path ?? null,
      });
      if (result.ok) setStep("saved");
      else setMessage(result.message);
    });
  }

  // 숫자를 잘못 눌렀을 때: 사진은 그대로 두고 숫자만 다시 눌러요
  function fix() {
    setValues({});
    setValue("");
    setMessage(null);
    setStep("systolic");
  }

  function restart() {
    setPhoto(null);
    setValues({});
    setValue("");
    setMessage(null);
    setStep("systolic");
  }

  if (step === "saved") {
    return (
      <div className="flex flex-col gap-md">
        <BackLink />
        <AfterSave
          summary={`${values.systolic} / ${values.diastolic}${values.pulse ? ` · 맥박 ${values.pulse}` : ""}`}
        />
      </div>
    );
  }

  if (reading && photo) {
    return (
      <div className="flex flex-col gap-md">
        <BackLink />
        <h1 className="px-sm text-headline font-bold">사진을 저장하고 있어요…</h1>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.preview} alt="찍은 혈압계 사진" className="max-h-80 w-full rounded-card bg-surface object-contain" />
        <p className="px-sm text-body text-muted-foreground">잠시만 기다려 주세요. 다음에 사진 속 숫자를 눌러 주세요.</p>
      </div>
    );
  }

  if (step === "confirm") {
    return (
      <div className="flex flex-col gap-md">
        <BackLink />
        <h1 className="px-sm text-headline font-bold">{edit ? "이 숫자로 고칠까요?" : "이 숫자가 맞나요?"}</h1>
        <div className="flex items-center gap-md rounded-card bg-surface p-lg">
          {photo && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={photo.preview} alt="찍은 혈압계 사진 (원본)" className="h-32 w-24 shrink-0 rounded-[12px] bg-muted object-cover" />
          )}
          <div className="flex flex-col gap-1">
          <p className="text-caption text-muted-foreground">위 숫자 / 아래 숫자</p>
          <p className={`font-bold whitespace-nowrap tabular-nums ${photo ? "text-[44px] leading-tight tracking-[-0.03em]" : "text-display"}`}>
            {values.systolic} / {values.diastolic}
          </p>
          {values.pulse ? <p className="text-title text-muted-foreground tabular-nums">맥박 {values.pulse}</p> : null}
          </div>
        </div>
        {message && <Notice tone="error">{message}</Notice>}
        <Button className="mt-md" onClick={save} disabled={pending}>
          {pending ? "저장 중…" : edit ? "고쳐서 저장하기" : "저장하기"}
        </Button>
        <Button variant="ghost" className="bg-muted text-foreground" onClick={photo ? fix : restart}>
          {photo ? "숫자 다시 누르기" : "처음부터 다시 입력"}
        </Button>
      </div>
    );
  }

  const done = (["systolic", "diastolic", "pulse"] as const).indexOf(step);

  // 맨 윗줄: 왼쪽 "‹ 처음으로", 오른쪽 사진 버튼 (아래쪽은 휴대폰에서 잘려서 위로 올림)
  const topRow = (
    <div className="flex items-center justify-between">
      <BackLink />
      <input ref={fileInput} type="file" accept="image/*" capture="environment" className="hidden" onChange={onPhoto} />
      {edit ? (
        <span className="flex min-h-tap items-center rounded-full bg-muted px-md text-body text-muted-foreground tabular-nums">
          지금 <b className="ml-1 text-foreground">{edit.systolic}/{edit.diastolic}</b>
        </span>
      ) : photo?.path ? (
        <span className="flex min-h-tap items-center gap-1 rounded-full bg-primary-soft px-md text-body font-semibold text-primary-strong">
          <CircleCheck aria-hidden className="size-6" strokeWidth={2.2} />
          사진 저장됨
        </span>
      ) : (
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="flex min-h-tap items-center gap-1 rounded-full bg-primary-soft px-md text-body font-semibold text-primary-strong active:bg-primary-soft/70"
        >
          <Camera aria-hidden className="size-6" strokeWidth={2.2} />
          사진 찍기
        </button>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-md">
      {topRow}
      {/* 순서: 위 숫자 → 아래 숫자 → 맥박. 지나온 칸엔 넣은 숫자를 보여 줘요 */}
      <ol aria-label="입력 순서" className="grid grid-cols-3 gap-sm px-sm">
        {(["systolic", "diastolic", "pulse"] as const).map((k, i) => (
          <li key={k} className="flex flex-col gap-1.5">
            <span className={`h-1.5 rounded-full ${i <= done ? "bg-primary" : "bg-muted"}`} />
            <span className={`text-caption ${i === done ? "font-bold text-primary-strong" : "text-muted-foreground"}`}>
              {i < done ? `${LABEL[k]} ${values[k]}` : LABEL[k]}
            </span>
          </li>
        ))}
      </ol>

      <h1 className="px-sm text-headline font-bold">{OBJ[step]} 눌러 주세요</h1>
      <p
        aria-live="polite"
        className={`flex h-[72px] items-center justify-center rounded-card bg-surface text-display font-bold tabular-nums ring-inset ${value ? "ring-[3px] ring-primary" : ""}`}
      >
        {value || <span className="text-muted-foreground/50">0</span>}
      </p>
      {message && <Notice tone="error">{message}</Notice>}

      <div className="grid grid-cols-3 gap-sm">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <Button key={d} variant="secondary" size="key" onClick={() => press(d)}>
            {d}
          </Button>
        ))}
        <Button variant="ghost" size="key" className="bg-muted text-body text-foreground" onClick={() => setValue((v) => v.slice(0, -1))}>
          <Delete aria-hidden className="size-7" strokeWidth={2.2} />
          지우기
        </Button>
        <Button variant="secondary" size="key" onClick={() => press("0")}>
          0
        </Button>
        <Button size="key" className="text-title" onClick={next}>
          다음
        </Button>
      </div>

      {step === "pulse" && (
        <Button variant="ghost" className="bg-muted text-foreground" onClick={skipPulse}>
          맥박은 건너뛰기
        </Button>
      )}
    </div>
  );
}
