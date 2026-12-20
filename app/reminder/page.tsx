import { PageHeader, Screen } from "@/components/page-header";
import { ReminderToggle } from "@/components/reminder-toggle";

// 혈압 알림: 켜기 · 끄기 · 시간 고르기 · 시험 (decisions 22번)
export default function ReminderPage() {
  return (
    <Screen bottomCta>
      <PageHeader title="혈압 알림" sub="잴 시간을 휴대폰 알림으로 알려 드려요" />
      <ReminderToggle />
    </Screen>
  );
}
