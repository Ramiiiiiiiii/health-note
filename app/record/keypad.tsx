"use client";

import { useState, useTransition } from "react";
import { saveBloodPressure } from "./actions";
import { AfterSave } from "./after-save";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/notice";
import { Delete } from "lucide-react";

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

export function Keypad() {
  const [step, setStep] = useState<Step>("systolic");
  const [value, setValue] = useState("");
  const [values, setValues] = useState<{
    systolic?: number;
    diastolic?: number;
    pulse?: number | null;
  }>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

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
    startTransition(async () => {
      const result = await saveBloodPressure({
        systolic: values.systolic!,
        diastolic: values.diastolic!,
        pulse: values.pulse ?? null,
      });
      if (result.ok) setStep("saved");
      else setMessage(result.message);
    });
  }

  function restart() {
    setValues({});
    setValue("");
    setMessage(null);
    setStep("systolic");
  }

  if (step === "saved") {
    return (
      <AfterSave
        summary={`${values.systolic} / ${values.diastolic}${values.pulse ? ` · 맥박 ${values.pulse}` : ""}`}
      />
    );
  }

  if (step === "confirm") {
    return (
      <div className="flex flex-col gap-md">
        <h1 className="px-sm text-headline font-bold">이 숫자가 맞나요?</h1>
        <div className="flex flex-col gap-1 rounded-card bg-surface p-lg">
          <p className="text-caption text-muted-foreground">위 숫자 / 아래 숫자</p>
          <p className="text-display font-bold tabular-nums">
            {values.systolic} / {values.diastolic}
          </p>
          {values.pulse ? <p className="text-title text-muted-foreground tabular-nums">맥박 {values.pulse}</p> : null}
        </div>
        {message && <Notice tone="error">{message}</Notice>}
        <Button className="mt-md" onClick={save} disabled={pending}>
          {pending ? "저장 중…" : "저장하기"}
        </Button>
        <Button variant="ghost" className="bg-muted text-foreground" onClick={restart}>
          처음부터 다시 입력
        </Button>
      </div>
    );
  }

  const done = (["systolic", "diastolic", "pulse"] as const).indexOf(step);

  return (
    <div className="flex flex-col gap-md">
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
        className={`flex h-20 items-center justify-center rounded-card bg-surface text-display font-bold tabular-nums ring-inset ${value ? "ring-[3px] ring-primary" : ""}`}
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
