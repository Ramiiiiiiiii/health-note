import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

// 화면 제목 + "처음으로" (docs/design.md: 제목은 text-headline, 처음으로는 ghost 버튼)
export function PageHeader({ title, back = true }: { title: string; back?: boolean }) {
  return (
    <header className="flex items-center justify-between gap-md">
      <h1 className="text-headline font-bold">{title}</h1>
      {back && (
        <Link href="/" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          처음으로
        </Link>
      )}
    </header>
  );
}

// 모든 화면이 같은 폭 · 같은 여백을 쓰게 해요 (space-lg)
export function Screen({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto flex w-full max-w-[448px] flex-1 flex-col gap-lg p-lg">{children}</main>;
}
