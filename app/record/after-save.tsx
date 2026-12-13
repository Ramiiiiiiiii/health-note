"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { checkMedicine, logCondition, type Condition } from "./actions";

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
      <div className="flex flex-col gap-6">
        <p className="rounded-2xl bg-green-50 p-8 text-center text-4xl font-bold">오늘 기록 끝!</p>
        <Link href="/" className="rounded-2xl bg-black p-5 text-center text-2xl font-bold text-white">
          처음으로
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="rounded-2xl bg-green-50 p-5 text-center text-2xl font-bold">
        저장했어요 · {summary}
      </p>

      {message && <p className="text-center text-xl text-red-600">{message}</p>}

      {step === "medicine" ? (
        <>
          <button
            onClick={() => run(checkMedicine, "condition")}
            disabled={pending}
            className="rounded-2xl bg-black p-8 text-3xl font-bold text-white disabled:opacity-50"
          >
            {pending ? "저장 중…" : "💊 약 먹었어요"}
          </button>
          <button
            onClick={() => setStep("condition")}
            disabled={pending}
            className="rounded-2xl border-2 border-gray-300 p-4 text-xl"
          >
            아직 안 먹었어요
          </button>
        </>
      ) : (
        <>
          <p className="text-center text-2xl font-semibold">오늘 몸은 어떤가요?</p>
          {CONDITION_BUTTONS.map((c) => (
            <button
              key={c.value}
              onClick={() => run(() => logCondition(c.value), "done")}
              disabled={pending}
              className="rounded-2xl bg-gray-100 p-6 text-3xl font-bold active:bg-gray-300 disabled:opacity-50"
            >
              {c.label}
            </button>
          ))}
          <button
            onClick={() => setStep("done")}
            disabled={pending}
            className="rounded-2xl border-2 border-gray-300 p-4 text-xl"
          >
            건너뛰기
          </button>
        </>
      )}
    </div>
  );
}
