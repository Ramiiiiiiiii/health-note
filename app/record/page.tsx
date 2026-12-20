import { Keypad } from "./keypad";
import { Screen } from "@/components/page-header";

// 로그인 확인은 proxy.ts가, 저장 권한은 서버 액션 + RLS가 맡아요.
export default function RecordPage() {
  return (
    <Screen>
      {/* "‹ 처음으로" 줄은 Keypad 안에서 그려요 (오른쪽에 사진 버튼을 두려고) */}
      <Keypad />
    </Screen>
  );
}
