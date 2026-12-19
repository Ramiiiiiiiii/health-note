"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

// 누르면 바로 "보내는 중…"으로 바뀌고 잠겨요. 여러 번 누르는 걸 막아요.
export function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "보내는 중…" : "로그인 링크 받기"}
    </Button>
  );
}
