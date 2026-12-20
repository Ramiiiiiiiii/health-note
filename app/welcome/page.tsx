import Link from "next/link";
import { CalendarDays, Grid3x3, Pill } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BottomCTA, Screen } from "@/components/page-header";
import { IconTile, Panel } from "@/components/list-row";

// 랜딩: 처음 본 사람이 5초 안에 "혈압 기록하는 앱"인 걸 알게 해요.
const STEPS = [
  { icon: Grid3x3, tint: "blue", title: "큰 숫자 버튼으로 혈압 기록" },
  { icon: Pill, tint: "green", title: "약 먹었는지 한 번에 체크" },
  { icon: CalendarDays, tint: "orange", title: "병원 갈 때 보여 줄 정리" },
] as const;

export default function WelcomePage() {
  return (
    <Screen>
      <section className="flex flex-col gap-1 px-sm pt-md">
        <p className="text-body font-bold text-primary-strong">내 건강 노트</p>
        <h1 className="text-headline font-bold">
          혈압과 약,
          <br />
          쉽게 기록해요
        </h1>
        <p className="text-body text-muted-foreground">하루 10초면 돼요. 기록은 저절로 모여요.</p>
      </section>

      <Panel className="py-md">
        <p className="text-caption text-muted-foreground">예시 · 오늘 아침</p>
        <p className="flex items-baseline gap-sm whitespace-nowrap">
          <span className="text-[44px] leading-tight font-bold tracking-[-0.03em] tabular-nums">128 / 82</span>
          <span className="text-body font-medium text-muted-foreground">mmHg</span>
        </p>
      </Panel>

      <Panel className="flex flex-col gap-md py-md">
        {STEPS.map((s) => (
          <div key={s.title} className="flex items-center gap-md">
            <IconTile icon={s.icon} tint={s.tint} />
            <b className="text-body font-semibold">{s.title}</b>
          </div>
        ))}
      </Panel>

      <BottomCTA>
        <Link href="/login" className={buttonVariants()}>
          시작하기
        </Link>
      </BottomCTA>
    </Screen>
  );
}
