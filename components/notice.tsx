// 상태 안내 (docs/design.md 3 · 4장). 오류는 "무엇이 · 어떻게" 두 가지를 담아요.
type Tone = "error" | "done" | "info";

const TONE: Record<Tone, string> = {
  error: "border-danger/40 bg-surface text-danger",
  done: "border-transparent bg-primary-soft text-primary-strong",
  info: "border-border bg-surface text-foreground",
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
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-card border-2 p-md text-center text-body ${TONE[tone]} ${className}`}
    >
      {children}
    </p>
  );
}
