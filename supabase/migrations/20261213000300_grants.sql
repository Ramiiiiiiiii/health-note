-- 로그인한 사용자(authenticated)가 표를 쓸 수 있게 허락해요.
-- 이 프로젝트는 새 표를 자동으로 열어 주지 않아서 직접 적어 줘야 해요.
-- 어떤 줄을 볼 수 있는지는 여전히 RLS가 막아요 — 본인 것만.
-- 로그인 안 한 사람(anon)에게는 아무것도 주지 않아요.

grant select, insert, update, delete on public.bp_records     to authenticated;
grant select, insert, delete         on public.med_checks     to authenticated;
grant select, insert, delete         on public.condition_logs to authenticated;
