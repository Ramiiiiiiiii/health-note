import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

// 빈 화면 안내 (docs/design.md 4 · 5장): 아이콘 하나 + 한 줄 + 다음 할 일 버튼 하나
export function EmptyState({ icon: Icon, text, action }: { icon: LucideIcon; text: string; action?: { href: string; label: string } }) {
  return (
    <section className="flex flex-col gap-md rounded-card bg-surface p-lg">
      <span className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary-strong">
        <Icon aria-hidden className="size-7" strokeWidth={2.2} />
      </span>
      <p className="text-title font-bold">{text}</p>
      {action && (
        <Link href={action.href} className={buttonVariants({ variant: "outline", className: "w-full" })}>
          {action.label}
        </Link>
      )}
    </section>
  );
}
