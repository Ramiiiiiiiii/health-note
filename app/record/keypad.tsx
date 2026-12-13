"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { saveBloodPressure } from "./actions";

type Step = "systolic" | "diastolic" | "pulse" | "confirm" | "saved";

const LABEL: Record<"systolic" | "diastolic" | "pulse", string> = {
  systolic: "위 숫자",
  diastolic: "아래 숫자",
  pulse: "맥박",
};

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
      setMessage("숫자를 다시 확인해 주세요.");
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
      <div className="flex flex-col gap-6">
        <p className="rounded-2xl bg-green-50 p-6 text-center text-3xl font-bold">
          저장했어요
        </p>
        <p className="text-center text-2xl">
          {values.systolic} / {values.diastolic}
          {values.pulse ? ` · 맥박 ${values.pulse}` : ""}
        </p>
        <Link href="/" className="rounded-2xl bg-black p-5 text-center text-2xl font-bold text-white">
          처음으로
        </Link>
      </div>
    );
  }

  if (step === "confirm") {
    return (
      <div className="flex flex-col gap-6">
        <p className="text-center text-xl text-gray-600">이 숫자가 맞나요?</p>
        <p className="text-center text-6xl font-bold tabular-nums">
          {values.systolic} / {values.diastolic}
        </p>
        {values.pulse ? (
          <p className="text-center text-3xl tabular-nums">맥박 {values.pulse}</p>
        ) : null}
        {message && <p className="text-center text-xl text-red-600">{message}</p>}
        <button
          onClick={save}
          disabled={pending}
          className="rounded-2xl bg-black p-6 text-3xl font-bold text-white disabled:opacity-50"
        >
          {pending ? "저장 중…" : "저장"}
        </button>
        <button onClick={restart} className="rounded-2xl border-2 border-gray-300 p-4 text-xl">
          다시 입력
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-2xl font-semibold">{LABEL[step]}</p>
      <p
        aria-live="polite"
        className="h-24 rounded-2xl border-2 border-gray-300 text-center text-7xl leading-[6rem] font-bold tabular-nums"
      >
        {value}
      </p>
      {message && <p className="text-center text-xl text-red-600">{message}</p>}

      <div className="grid grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button
            key={d}
            onClick={() => press(d)}
            className="rounded-2xl bg-gray-100 py-5 text-4xl font-bold active:bg-gray-300"
          >
            {d}
          </button>
        ))}
        <button
          onClick={() => setValue((v) => v.slice(0, -1))}
          className="rounded-2xl bg-gray-100 py-5 text-2xl active:bg-gray-300"
        >
          지우기
        </button>
        <button
          onClick={() => press("0")}
          className="rounded-2xl bg-gray-100 py-5 text-4xl font-bold active:bg-gray-300"
        >
          0
        </button>
        <button
          onClick={next}
          className="rounded-2xl bg-black py-5 text-2xl font-bold text-white"
        >
          다음
        </button>
      </div>

      {step === "pulse" && (
        <button onClick={skipPulse} className="rounded-2xl border-2 border-gray-300 p-4 text-xl">
          맥박 건너뛰기
        </button>
      )}
    </div>
  );
}
