-- S3. 약 먹었어요 + 몸 상태 한 줄
-- 두 표 모두 주인은 본인 (decisions 4번) — RLS로 본인 것만 보고 · 쓰고 · 지울 수 있어요.

-- 약 체크: 약 목록 없이 "약 먹었어요" 한 번 (decisions 15번)
create table if not exists public.med_checks (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  checked_at timestamptz not null default now()
);

create index if not exists med_checks_user_checked_idx
  on public.med_checks (user_id, checked_at desc);

alter table public.med_checks enable row level security;

create policy "본인 약 체크 보기" on public.med_checks
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "본인 약 체크 쓰기" on public.med_checks
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "본인 약 체크 지우기" on public.med_checks
  for delete to authenticated using ((select auth.uid()) = user_id);

-- 몸 상태: 셋 중 하나, 건너뛰면 아무것도 안 남김 (decisions 16번)
create table if not exists public.condition_logs (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  condition text not null check (condition in ('good', 'dizzy', 'uncomfortable')),
  logged_at timestamptz not null default now()
);

create index if not exists condition_logs_user_logged_idx
  on public.condition_logs (user_id, logged_at desc);

alter table public.condition_logs enable row level security;

create policy "본인 몸 상태 보기" on public.condition_logs
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "본인 몸 상태 쓰기" on public.condition_logs
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "본인 몸 상태 지우기" on public.condition_logs
  for delete to authenticated using ((select auth.uid()) = user_id);
