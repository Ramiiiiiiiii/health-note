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
      <div className={back ? "" : "pt-md"}>
        <h1 className="text-headline font-bold">{title}</h1>
        {sub && <p className="mt-1 text-body text-muted-foreground">{sub}</p>}
      </div>
    </header>
  );
}

// 제목 없이 "‹ 처음으로"만 (기록 화면처럼 안내 문장이 제목 역할을 할 때)
export function BackLink() {
  return (
    <Link
      href="/"
      className="-ml-sm flex min-h-tap w-fit items-center gap-1 rounded-button px-sm text-body font-medium text-muted-foreground active:bg-muted"
    >
      <ChevronLeft aria-hidden className="size-7" strokeWidth={2.2} />
      처음으로
    </Link>
  );
}

// 모든 화면이 같은 폭 · 같은 여백을 써요. 어르신은 스크롤을 잘 안 하니 한 화면에 다 들어오게 만들어요.
// bottomCta는 예전 호출과 맞추려고 남겨 둬요 (BottomCTA가 흐름 안에 있어서 따로 자리를 비울 필요 없음).
export function Screen({ children }: { children: React.ReactNode; bottomCta?: boolean }) {
  return (
    <main className="mx-auto flex w-full max-w-[448px] flex-1 flex-col gap-md px-md pt-sm">
      {children}
    </main>
  );
}

// 화면 맨 아래 주요 버튼 자리 (토스식). 내용 위를 덮지 않게 흐름 안에서 맨 아래로 밀어요.
export function BottomCTA({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-md mt-auto bg-background px-md pt-sm pb-[max(env(safe-area-inset-bottom),16px)]">
      <div className="flex flex-col gap-sm">{children}</div>
    </div>
  );
}
