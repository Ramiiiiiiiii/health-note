"use client";

import { useState, useTransition } from "react";
import { deleteRecord } from "./actions";

// 잘못 누를 수 있으니 한 번 더 물어봐요.
export function DeleteButton({ id }: { id: string }) {
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!asking) {
    return (
      <button onClick={() => setAsking(true)} className="rounded-xl border-2 border-gray-300 px-4 py-2 text-lg">
        지우기
      </button>
    );
  }

  return (
    <div className="flex gap-2">
      <button
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const r = await deleteRecord(id);
            if (!r.ok) setFailed(true);
          })
        }
        className="rounded-xl bg-red-600 px-4 py-2 text-lg font-bold text-white disabled:opacity-50"
      >
        {pending ? "지우는 중…" : failed ? "다시 눌러 주세요" : "네, 지워요"}
      </button>
      <button onClick={() => setAsking(false)} className="rounded-xl border-2 border-gray-300 px-4 py-2 text-lg">
        아니요
      </button>
    </div>
  );
}
