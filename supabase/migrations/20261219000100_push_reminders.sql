-- 매일 아침 10시 혈압 알림 (웹 푸시)
-- 1) 알림 구독: 휴대폰(브라우저)마다 한 줄. 본인 것만 보고 · 넣고 · 지울 수 있어요.
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  last_reminded_on date,
  created_at timestamptz not null default now()
);

create index if not exists push_subscriptions_user_id_idx on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;

create policy "본인 알림 구독만 보기" on public.push_subscriptions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "본인 알림 구독만 넣기" on public.push_subscriptions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "본인 알림 구독만 지우기" on public.push_subscriptions
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.push_subscriptions from anon;
grant select, insert, delete on public.push_subscriptions to authenticated;

-- 2) 10시에 보낼 사람 고르기. 보내는 주소(/api/remind)만 부를 수 있게 비밀 문장을 확인해요.
--    여기 적힌 건 비밀 문장의 "지문(sha256)"이라 공개돼도 원래 문장을 알 수 없어요.
--    - 한국 시간 10시 전이면 아무도 고르지 않아요.
--    - 오늘 이미 알림을 받았거나, 오늘 혈압을 이미 기록했으면 빼요.
--    - 고르면서 "오늘 보냄"으로 표시해서, 여러 번 불려도 하루 한 번만 가요.
create or replace function public.claim_due_reminders(p_secret text)
returns table (id uuid, endpoint text, p256dh text, auth text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Seoul')::date;
begin
  if encode(sha256(convert_to(p_secret, 'UTF8')), 'hex')
     <> 'd7efaf4223b03ad68b188f0e4d44c193d2f5ee3353b397acf60f752a69a9fb59' then
    raise exception 'not allowed';
  end if;

  if extract(hour from now() at time zone 'Asia/Seoul') < 10 then
    return;
  end if;

  return query
  update public.push_subscriptions s
     set last_reminded_on = today
   where s.last_reminded_on is distinct from today
     and not exists (
       select 1 from public.bp_records b
        where b.user_id = s.user_id
          and (b.measured_at at time zone 'Asia/Seoul')::date = today
     )
  returning s.id, s.endpoint, s.p256dh, s.auth;
end;
$$;

-- 3) 휴대폰에서 알림을 끄거나 앱을 지워 더 이상 못 받는 구독은 지워요.
create or replace function public.drop_push_subscription(p_secret text, p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if encode(sha256(convert_to(p_secret, 'UTF8')), 'hex')
     <> 'd7efaf4223b03ad68b188f0e4d44c193d2f5ee3353b397acf60f752a69a9fb59' then
    raise exception 'not allowed';
  end if;
  delete from public.push_subscriptions where id = p_id;
end;
$$;

revoke all on function public.claim_due_reminders(text) from public;
revoke all on function public.drop_push_subscription(text, uuid) from public;
grant execute on function public.claim_due_reminders(text) to anon, authenticated;
grant execute on function public.drop_push_subscription(text, uuid) to anon, authenticated;
