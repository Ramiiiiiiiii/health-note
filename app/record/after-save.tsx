"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { checkMedicine, logCondition, type Condition } from "./actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/notice";

// S3. 혈압 저장 뒤 → "약 먹었어요" → 몸 상태(건너뛰어도 됨) → "오늘 기록 끝!"
type Step = "medicine" | "condition" | "done";

const CONDITION_BUTTONS: { value: Condition; label: string }[] = [
  { value: "good", label: "😊 괜찮음" },
  { value: "dizzy", label: "😵 어지러움" },
  { value: "uncomfortable", label: "🤕 불편함" },
];

export function AfterSave({ summary }: { summary: string }) {
  const [step, setStep] = useState<Step>("medicine");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<{ ok: boolean; message?: string }>, nextStep: Step) {
    setMessage(null);
    startTransition(async () => {
      const result = await action();
      if (result.ok) setStep(nextStep);
      else setMessage(result.message ?? "다시 눌러 주세요.");
    });
  }

  if (step === "done") {
    return (
      <div className="flex flex-col gap-lg">
        <section className="flex flex-col items-center gap-sm rounded-card bg-primary-soft p-lg text-center">
          <span aria-hidden className="text-display">🎉</span>
          <p className="text-headline font-bold text-primary-strong">오늘 기록 끝!</p>
          <p className="text-body">잘하셨어요. 기록은 이번 주 · 월별에 저절로 모여요.</p>
        </section>
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          처음으로
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-md">
      <Notice tone="done" className="text-title font-bold">
        저장했어요 · <span className="tabular-nums">{summary}</span>
      </Notice>

      {message && <Notice tone="error">{message}</Notice>}

      {step === "medicine" ? (
        <>
          <p className="pt-md text-center text-title font-bold">오늘 약은 드셨나요?</p>
          <Button size="lg" onClick={() => run(checkMedicine, "condition")} disabled={pending}>
            {pending ? "저장 중…" : "💊 약 먹었어요"}
          </Button>
          <Button variant="outline" onClick={() => setStep("condition")} disabled={pending}>
            아직 안 먹었어요
          </Button>
        </>
      ) : (
        <>
          <p className="pt-md text-center text-title font-bold">오늘 몸은 어떤가요?</p>
          {CONDITION_BUTTONS.map((c) => (
            <Button
              key={c.value}
              variant="secondary"
              size="lg"
              onClick={() => run(() => logCondition(c.value), "done")}
              disabled={pending}
            >
              {c.label}
            </Button>
          ))}
          <Button variant="ghost" onClick={() => setStep("done")} disabled={pending}>
            건너뛰기
          </Button>
        </>
      )}
    </div>
  );
}
