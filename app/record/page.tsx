import { Keypad } from "./keypad";
import { PageHeader, Screen } from "@/components/page-header";

// 로그인 확인은 proxy.ts가, 저장 권한은 서버 액션 + RLS가 맡아요.
export default function RecordPage() {
  return (
    <Screen>
      <PageHeader title="혈압 기록" />
      <Keypad />
    </Screen>
  );
}
