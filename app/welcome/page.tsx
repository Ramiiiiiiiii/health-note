import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Screen } from "@/components/page-header";

// 랜딩: 처음 본 사람이 5초 안에 "혈압 기록하는 앱"인 걸 알게 해요.
const STEPS = [
  { emoji: "🔢", title: "큰 숫자 버튼으로 혈압 기록", text: "위 숫자 · 아래 숫자만 누르면 끝나요" },
  { emoji: "💊", title: "약 먹었는지 한 번에 체크", text: "기록하고 나면 바로 물어봐요" },
  { emoji: "📈", title: "이번 주 · 월별로 저절로 정리", text: "병원 갈 때 그대로 보여 주세요" },
];

export default function WelcomePage() {
  return (
    <Screen>
      <section className="flex flex-col gap-md pt-lg text-center">
        <p className="text-title font-bold text-primary-strong">내 건강 노트</p>
        <h1 className="text-headline font-bold">
          혈압과 약,
          <br />
          큰 버튼으로 쉽게 기록해요
        </h1>
        <p className="text-body text-muted-foreground">하루 10초면 돼요. 기록은 저절로 모여요.</p>
      </section>

      <div aria-hidden className="mx-auto flex flex-col items-center rounded-card border-2 border-border bg-surface px-lg py-md">
        <span className="text-caption text-muted-foreground">오늘 아침</span>
        <span className="text-display font-bold tabular-nums">128 / 82</span>
        <span className="text-caption text-primary-strong">저장했어요 ✅</span>
      </div>

      <ul className="flex flex-col gap-md">
        {STEPS.map((s) => (
          <li key={s.title} className="flex items-center gap-md rounded-card border-2 border-border bg-surface p-md">
            <span aria-hidden className="text-headline">{s.emoji}</span>
            <span>
              <b className="block text-body">{s.title}</b>
              <span className="text-caption text-muted-foreground">{s.text}</span>
            </span>
          </li>
        ))}
      </ul>

      <Link href="/login" className={buttonVariants({ size: "lg", className: "mt-auto" })}>
        시작하기
      </Link>
    </Screen>
  );
}
