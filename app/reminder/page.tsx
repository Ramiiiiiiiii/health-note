import { BackLink, Screen } from "@/components/page-header";
import { ReminderToggle } from "@/components/reminder-toggle";
import { signOut } from "../login/actions";

// 혈압 알림: 켜기 · 끄기 · 시간 고르기 · 시험 (decisions 22번)
// 로그아웃은 거의 안 쓰니 홈에서 빼고 여기 오른쪽 위에 작게 둬요.
export default function ReminderPage() {
  return (
    <Screen>
      <div className="flex items-center justify-between">
        <BackLink />
        <form action={signOut}>
          <button type="submit" className="min-h-tap rounded-button px-sm text-caption text-muted-foreground active:bg-muted">
            로그아웃
          </button>
        </form>
      </div>
      <h1 className="px-sm text-headline font-bold">알림 시간 고르기</h1>
      <ReminderToggle />
    </Screen>
  );
}
