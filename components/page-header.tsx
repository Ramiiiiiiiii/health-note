import Link from "next/link";
import { ChevronLeft } from "lucide-react";

// 화면 위: 왼쪽 "‹ 처음으로" → 그 아래 큰 제목 (왼쪽 정렬). docs/design.md 3장
export function PageHeader({ title, sub, back = true }: { title: string; sub?: string; back?: boolean }) {
  return (
    <header className="flex flex-col gap-sm">
      {back && (
        <Link
          href="/"
          className="-ml-sm flex min-h-tap w-fit items-center gap-1 rounded-button px-sm text-body font-medium text-muted-foreground active:bg-muted"
        >
          <ChevronLeft aria-hidden className="size-7" strokeWidth={2.2} />
          처음으로
        </Link>
      )}
      <div className={back ? "" : "pt-lg"}>
        <h1 className="text-headline font-bold">{title}</h1>
        {sub && <p className="mt-1 text-body text-muted-foreground">{sub}</p>}
      </div>
    </header>
  );
}

// 모든 화면이 같은 폭 · 같은 여백을 써요. 아래에 고정 버튼(BottomCTA)이 있으면 bottomCta로 자리를 비워요.
export function Screen({ children, bottomCta = false }: { children: React.ReactNode; bottomCta?: boolean }) {
  return (
    <main className={`mx-auto flex w-full max-w-[448px] flex-1 flex-col gap-md px-md pt-md ${bottomCta ? "pb-36" : "pb-lg"}`}>
      {children}
    </main>
  );
}

// 화면 맨 아래에 붙는 주요 버튼 자리 (토스식). 엄지로 바로 눌러요.
export function BottomCTA({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-background from-70% to-transparent px-md pt-lg pb-[max(env(safe-area-inset-bottom),20px)]">
      <div className="mx-auto flex max-w-[448px] flex-col gap-sm">{children}</div>
    </div>
  );
}
