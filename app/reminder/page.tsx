import { PageHeader, Screen } from "@/components/page-header";
import { ReminderToggle } from "@/components/reminder-toggle";
import { Button } from "@/components/ui/button";
import { signOut } from "../login/actions";

// 혈압 알림: 켜기 · 끄기 · 시간 고르기 · 시험 (decisions 22번)
// 로그아웃은 거의 안 쓰니 홈에서 빼고 여기 아래에 작게 둬요.
export default function ReminderPage() {
  return (
    <Screen>
      <PageHeader title="혈압 알림" sub="잴 시간을 휴대폰 알림으로 알려 드려요" />
      <ReminderToggle />
      <form action={signOut} className="flex justify-center">
        <Button type="submit" variant="ghost" size="sm" className="text-caption">
          로그아웃
        </Button>
      </form>
    </Screen>
  );
}
