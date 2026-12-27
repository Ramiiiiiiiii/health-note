-- 첫 알림을 보내고 1시간이 지나도 오늘 혈압 기록이 없으면 한 번 더 알려요. (하루에 많아야 두 번)
alter table public.push_subscriptions
  add column if not exists last_reminded_at timestamptz,
  add column if not exists remind_count smallint not null default 0;

-- 보낼 사람 고르기 (시각을 넣을 수 있어서 시험하기 쉬워요). 밖에서는 부를 수 없어요.
--  1번째: 고른 시간부터 2시간 안 · 오늘 아직 안 보냄 · 오늘 기록 없음
--  2번째: 1번째를 보낸 뒤 1~2시간 · 오늘 한 번만 보냄 · 오늘 기록 없음
--         예약은 30분마다 돌고 몇 초씩 어긋나서, 1시간을 55분으로 넉넉하게 봐요.
create or replace function public.pick_due_reminders(p_now timestamptz)
returns table (id uuid, endpoint text, p256dh text, auth text, nth smallint)
language plpgsql
security definer
set search_path = ''
as $$
declare
  now_kst timestamp := p_now at time zone 'Asia/Seoul';
  today date := now_kst::date;
  now_time time := now_kst::time;
begin
  return query
  update public.push_subscriptions s
     set remind_count = case when s.last_reminded_on is distinct from today then 1 else 2 end,
         last_reminded_on = today,
         last_reminded_at = p_now
   where (
       (s.last_reminded_on is distinct from today
         and now_time >= s.remind_time
         and now_time < s.remind_time + interval '2 hours')
       or
       (s.last_reminded_on = today
         and s.remind_count = 1
         and s.last_reminded_at <= p_now - interval '55 minutes'
         and s.last_reminded_at > p_now - interval '2 hours')
     )
     and not exists (
       select 1 from public.bp_records b
        where b.user_id = s.user_id
          and (b.measured_at at time zone 'Asia/Seoul')::date = today
     )
  returning s.id, s.endpoint, s.p256dh, s.auth, s.remind_count;
end;
$$;

revoke all on function public.pick_due_reminders(timestamptz) from public, anon, authenticated;

-- 돌려주는 칸(nth: 몇 번째 알림)이 늘어서 지우고 다시 만들어요. 비밀 문장 확인은 그대로예요.
drop function if exists public.claim_due_reminders(text);
create function public.claim_due_reminders(p_secret text)
returns table (id uuid, endpoint text, p256dh text, auth text, nth smallint)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if encode(sha256(convert_to(p_secret, 'UTF8')), 'hex')
     is distinct from 'd7efaf4223b03ad68b188f0e4d44c193d2f5ee3353b397acf60f752a69a9fb59' then
    raise exception 'not allowed';
  end if;
  return query select * from public.pick_due_reminders(now());
end;
$$;

revoke all on function public.claim_due_reminders(text) from public;
grant execute on function public.claim_due_reminders(text) to anon, authenticated;
