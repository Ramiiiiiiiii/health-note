"use client";

import { useState, useTransition } from "react";
import { deleteRecord } from "./actions";
import { Button } from "@/components/ui/button";

// 잘못 누를 수 있으니 한 번 더 물어봐요. 위험색은 "네, 지워요"에만 (docs/design.md 3장)
export function DeleteButton({ id }: { id: string }) {
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!asking) {
    return (
      <Button variant="ghost" size="sm" className="bg-muted text-foreground" onClick={() => setAsking(true)}>
        지우기
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-sm">
      <Button
        variant="destructive"
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const r = await deleteRecord(id);
            if (!r.ok) setFailed(true);
          })
        }
      >
        {pending ? "지우는 중…" : failed ? "못 지웠어요. 다시 눌러 주세요" : "네, 지워요"}
      </Button>
      <Button variant="ghost" size="sm" className="bg-muted text-foreground" onClick={() => setAsking(false)}>
        아니요
      </Button>
    </div>
  );
}
