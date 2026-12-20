-- 알림 시간을 사람마다(휴대폰마다) 고를 수 있게 해요. 기본 10:00, 30분 단위, 06:00~21:00. (밤 12시를 넘기지 않게)
alter table public.push_subscriptions
  add column if not exists remind_time time not null default '10:00';

alter table public.push_subscriptions
  drop constraint if exists push_subscriptions_remind_time_check;
alter table public.push_subscriptions
  add constraint push_subscriptions_remind_time_check
  check (remind_time between '06:00' and '21:00' and extract(minute from remind_time) in (0, 30) and extract(second from remind_time) = 0);

-- 본인 것의 알림 시간만 바꿀 수 있어요 (다른 칸은 못 바꿔요).
drop policy if exists "본인 알림 시간만 바꾸기" on public.push_subscriptions;
create policy "본인 알림 시간만 바꾸기" on public.push_subscriptions
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
grant update (remind_time) on public.push_subscriptions to authenticated;

-- 보낼 사람 고르기: 각자 고른 시간이 됐고(2시간 안), 오늘 아직 안 보냈고, 오늘 기록이 없는 사람.
--  - "2시간 안"인 이유: 늦은 오후에 알림을 켰다고 아침 알림이 뒤늦게 울리지 않게. 예약이 한 번 빠져도 다음 번에 보내게.
create or replace function public.claim_due_reminders(p_secret text)
returns table (id uuid, endpoint text, p256dh text, auth text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  now_kst timestamp := now() at time zone 'Asia/Seoul';
  today date := now_kst::date;
  now_time time := now_kst::time;
begin
  if encode(sha256(convert_to(p_secret, 'UTF8')), 'hex')
     <> 'd7efaf4223b03ad68b188f0e4d44c193d2f5ee3353b397acf60f752a69a9fb59' then
    raise exception 'not allowed';
  end if;

  return query
  update public.push_subscriptions s
     set last_reminded_on = today
   where s.last_reminded_on is distinct from today
     and now_time >= s.remind_time
     and now_time < s.remind_time + interval '2 hours'
     and not exists (
       select 1 from public.bp_records b
        where b.user_id = s.user_id
          and (b.measured_at at time zone 'Asia/Seoul')::date = today
     )
  returning s.id, s.endpoint, s.p256dh, s.auth;
end;
$$;

-- 예약: 하루 한 번(10시) → 30분마다. (정각 · 30분에 불러요)
select cron.unschedule('bp-remind-10am-kst')
 where exists (select 1 from cron.job where jobname = 'bp-remind-10am-kst');

select cron.schedule(
  'bp-remind-every-30min',
  '0,30 * * * *',
  $$
  select net.http_post(
    url := 'https://health-note-plum.vercel.app/api/remind',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb,
    timeout_milliseconds := 10000
  );
  $$
);
