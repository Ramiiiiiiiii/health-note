import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";

// 아이콘 타일 + 이름 + 오른쪽 값 + › 한 줄 (토스식 목록). 카드 안에 여러 줄 넣어 써요.
const TINT = {
  blue: "bg-primary-soft text-primary-strong",
  orange: "bg-[#fef4e6] text-[#d17600]", // Montage orange 95 / 39
  green: "bg-[#f2fff6] text-[#009632]", // Montage green 99 / 40
  gray: "bg-muted text-muted-foreground",
} as const;

export function IconTile({ icon: Icon, tint = "blue", size = "md" }: { icon: LucideIcon; tint?: keyof typeof TINT; size?: "md" | "lg" }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-[14px] ${TINT[tint]} ${size === "lg" ? "size-14" : "size-11"}`}>
      <Icon aria-hidden className={size === "lg" ? "size-7" : "size-6"} strokeWidth={2.2} />
    </span>
  );
}

export function ListRow({
  href,
  icon,
  tint,
  label,
  value,
}: {
  href: string;
  icon: LucideIcon;
  tint?: keyof typeof TINT;
  label: string;
  value?: string;
}) {
  return (
    <Link href={href} className="-mx-sm flex min-h-tap items-center gap-md rounded-button px-sm py-sm active:bg-muted">
      <IconTile icon={icon} tint={tint} />
      <span className="text-body font-semibold">{label}</span>
      <span className="ml-auto flex items-center gap-1 text-caption text-muted-foreground">
        {value}
        <ChevronRight aria-hidden className="size-6" strokeWidth={2.2} />
      </span>
    </Link>
  );
}

// 흰 카드 (테두리 없음). 목록 · 숫자 카드에 써요.
export function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-card bg-surface p-lg ${className}`}>{children}</section>;
}

// 작은 메뉴 칸 (아이콘 + 이름). 홈에서 셋을 나란히 놓아 한 화면에 들어오게 해요.
export function MenuTile({ href, icon, tint, label, sub }: { href: string; icon: LucideIcon; tint?: keyof typeof TINT; label: string; sub?: string }) {
  return (
    <Link href={href} className="flex flex-col items-center gap-sm rounded-card bg-surface px-sm py-md active:bg-muted">
      <IconTile icon={icon} tint={tint} />
      <span className="flex flex-col items-center leading-tight">
        <span className="text-body font-semibold">{label}</span>
        {sub && <span className="mt-1 text-caption whitespace-nowrap text-muted-foreground">{sub}</span>}
      </span>
    </Link>
  );
}
