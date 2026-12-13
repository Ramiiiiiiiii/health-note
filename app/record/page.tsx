import { Keypad } from "./keypad";

// 로그인 확인은 proxy.ts가, 저장 권한은 서버 액션 + RLS가 맡아요.
export default function RecordPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">혈압 기록</h1>
      <Keypad />
    </main>
  );
}
