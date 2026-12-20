"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { checkMedicine, logCondition, type Condition } from "./actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/notice";
import { Annoyed, Frown, PartyPopper, Pill, Smile, type LucideIcon } from "lucide-react";

// S3. 혈압 저장 뒤 → "약 먹었어요" → 몸 상태(건너뛰어도 됨) → "오늘 기록 끝!"
type Step = "medicine" | "condition" | "done";

const CONDITION_BUTTONS: { value: Condition; label: string; icon: LucideIcon }[] = [
  { value: "good", label: "괜찮아요", icon: Smile },
  { value: "dizzy", label: "어지러워요", icon: Frown },
  { value: "uncomfortable", label: "불편해요", icon: Annoyed },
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
        <section className="flex flex-col gap-md px-sm pt-xl">
          <span className="grid size-16 place-items-center rounded-full bg-primary-soft text-primary-strong">
            <PartyPopper aria-hidden className="size-8" strokeWidth={2.2} />
          </span>
          <p className="text-headline font-bold">
            오늘 기록 끝!
            <br />
            잘하셨어요
          </p>
          <p className="text-body text-muted-foreground">기록은 이번 주 · 월별에 저절로 모여요.</p>
        </section>
        <Link href="/" className={buttonVariants({ className: "mt-lg" })}>
          처음으로
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-md">
      <Notice tone="done" className="font-semibold">
        저장했어요 · <span className="tabular-nums">{summary}</span>
      </Notice>

      {message && <Notice tone="error">{message}</Notice>}

      {step === "medicine" ? (
        <>
          <p className="px-sm pt-lg text-headline font-bold">오늘 약은 드셨나요?</p>
          <Button className="mt-md" onClick={() => run(checkMedicine, "condition")} disabled={pending}>
            <Pill aria-hidden className="size-7" strokeWidth={2.2} />
            {pending ? "저장 중…" : "네, 먹었어요"}
          </Button>
          <Button variant="ghost" className="bg-muted text-foreground" onClick={() => setStep("condition")} disabled={pending}>
            아직 안 먹었어요
          </Button>
        </>
      ) : (
        <>
          <p className="px-sm pt-lg text-headline font-bold">오늘 몸은 어떤가요?</p>
          {CONDITION_BUTTONS.map((c) => (
            <Button
              key={c.value}
              variant="secondary"
              className="justify-start gap-md px-lg"
              onClick={() => run(() => logCondition(c.value), "done")}
              disabled={pending}
            >
              <c.icon aria-hidden className="size-8 text-primary-strong" strokeWidth={2} />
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
