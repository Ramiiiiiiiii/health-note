-- RLS 점검에서 찾은 것: 기본으로 붙어 있던 필요 없는 권한 빼기
-- TRUNCATE(표 통째로 비우기)는 RLS를 거치지 않아서, 앱에서 안 쓰면 없애는 게 안전해요.
-- 로그인 안 한 사람(anon)은 이 표들에 아무 권한도 없게 해요.

revoke all on public.bp_records, public.med_checks, public.condition_logs from anon;
revoke truncate, references, trigger
  on public.bp_records, public.med_checks, public.condition_logs from authenticated;
