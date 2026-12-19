import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

// 빈 화면 안내 (docs/design.md 4 · 5장): 큰 이모지 하나 + 한 줄 + 다음 할 일 버튼 하나
export function EmptyState({ emoji, text, action }: { emoji: string; text: string; action?: { href: string; label: string } }) {
  return (
    <section className="flex flex-col items-center gap-md rounded-card border-2 border-border bg-surface p-lg text-center">
      <span aria-hidden className="text-display">{emoji}</span>
      <p className="text-title font-bold">{text}</p>
      {action && (
        <Link href={action.href} className={buttonVariants({ className: "w-full" })}>
          {action.label}
        </Link>
      )}
    </section>
  );
}
