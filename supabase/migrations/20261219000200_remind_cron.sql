-- 매일 아침 10시(한국 시간 = UTC 01:00)에 알림 보내는 주소를 불러요.
-- 비밀 문장은 여기 없어요: 주소(/api/remind)가 Vercel 환경 변수의 비밀 문장으로 DB 함수를 불러요.
-- 여러 번 불려도 claim_due_reminders가 하루 한 번만 고르니까 안전해요.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'bp-remind-10am-kst',
  '0 1 * * *',
  $$
  select net.http_post(
    url := 'https://health-note-plum.vercel.app/api/remind',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb,
    timeout_milliseconds := 10000
  );
  $$
);
