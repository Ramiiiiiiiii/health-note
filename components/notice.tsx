import { CircleAlert, CircleCheck, Info } from "lucide-react";

// 상태 안내 (docs/design.md 3 · 4장). 오류는 "무엇이 · 어떻게" 두 가지를 담아요.
type Tone = "error" | "done" | "info";

const TONE: Record<Tone, { box: string; Icon: typeof Info }> = {
  error: { box: "bg-[#feecec] text-danger", Icon: CircleAlert }, // Montage red 95
  done: { box: "bg-primary-soft text-primary-strong", Icon: CircleCheck },
  info: { box: "bg-surface text-foreground", Icon: Info },
};

export function Notice({
  tone = "info",
  children,
  className = "",
}: {
  tone?: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  const { box, Icon } = TONE[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex gap-sm rounded-button p-md text-body ${box} ${className}`}>
      <Icon aria-hidden className="mt-0.5 size-6 shrink-0" strokeWidth={2.2} />
      <p className="flex-1">{children}</p>
    </div>
  );
}
