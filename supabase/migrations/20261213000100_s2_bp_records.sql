-- S2. 큰 숫자판으로 혈압 기록
-- 혈압 기록 표. 기록의 주인은 본인 (decisions 4번) — RLS로 본인 것만 보고 · 쓰고 · 고치고 · 지울 수 있어요.

create table if not exists public.bp_records (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  systolic    smallint not null check (systolic between 60 and 260),   -- 위 숫자 (decisions 11번)
  diastolic   smallint not null check (diastolic between 30 and 160),  -- 아래 숫자
  pulse       smallint check (pulse between 30 and 200),               -- 맥박 (선택)
  measured_at timestamptz not null default now(),                      -- 측정 시간 = 저장 시각
  arm         text check (arm in ('left', 'right')),                   -- S7 전에는 비어 있음
  posture     text check (posture in ('sitting', 'lying')),            -- S7 전에는 비어 있음
  source      text not null default 'keypad' check (source in ('keypad', 'photo')),
  created_at  timestamptz not null default now()
);

create index if not exists bp_records_user_measured_idx
  on public.bp_records (user_id, measured_at desc);

alter table public.bp_records enable row level security;

create policy "본인 혈압 기록 보기" on public.bp_records
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "본인 혈압 기록 쓰기" on public.bp_records
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "본인 혈압 기록 고치기" on public.bp_records
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "본인 혈압 기록 지우기" on public.bp_records
  for delete to authenticated using ((select auth.uid()) = user_id);
