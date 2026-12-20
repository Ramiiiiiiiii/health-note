import Link from "next/link";
import { CalendarDays, Grid3x3, Pill } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BottomCTA, Screen } from "@/components/page-header";
import { IconTile, Panel } from "@/components/list-row";

// 랜딩: 처음 본 사람이 5초 안에 "혈압 기록하는 앱"인 걸 알게 해요.
const STEPS = [
  { icon: Grid3x3, tint: "blue", title: "큰 숫자 버튼으로 혈압 기록", text: "위 숫자 · 아래 숫자만 누르면 끝나요" },
  { icon: Pill, tint: "green", title: "약 먹었는지 한 번에 체크", text: "기록하고 나면 바로 물어봐요" },
  { icon: CalendarDays, tint: "orange", title: "이번 주 · 월별로 저절로 정리", text: "병원 갈 때 그대로 보여 주세요" },
] as const;

export default function WelcomePage() {
  return (
    <Screen bottomCta>
      <section className="flex flex-col gap-sm px-sm pt-xl pb-sm">
        <p className="text-body font-bold text-primary-strong">내 건강 노트</p>
        <h1 className="text-headline font-bold">
          혈압과 약,
          <br />
          큰 버튼으로 쉽게
          <br />
          기록해요
        </h1>
        <p className="text-body text-muted-foreground">하루 10초면 돼요. 기록은 저절로 모여요.</p>
      </section>

      <Panel>
        <p className="text-caption text-muted-foreground">예시 · 오늘 아침</p>
        <p className="mt-1 flex items-baseline gap-sm">
          <span className="text-[56px] leading-tight font-bold tracking-[-0.035em] tabular-nums">128 / 82</span>
          <span className="text-body font-medium text-muted-foreground">mmHg</span>
        </p>
      </Panel>

      <Panel className="flex flex-col gap-lg">
        {STEPS.map((s) => (
          <div key={s.title} className="flex items-center gap-md">
            <IconTile icon={s.icon} tint={s.tint} />
            <span>
              <b className="block text-body font-semibold">{s.title}</b>
              <span className="text-caption text-muted-foreground">{s.text}</span>
            </span>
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
