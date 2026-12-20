-- S9. 혈압계 사진으로 숫자 읽기 (decisions 13 · 14번)
-- 1) 사진 원본은 본인만 볼 수 있는 비공개 저장소(bp-photos)에 둬요. 경로: <내 user_id>/<파일 이름>.jpg
-- 2) 혈압 기록에 사진 위치(photo_path)를 붙여, 읽은 숫자 옆에 원본을 보여 줄 수 있게 해요 (PRD 원칙 5).

alter table public.bp_records
  add column if not exists photo_path text
  check (photo_path is null or photo_path like (user_id::text || '/%'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bp-photos', 'bp-photos', false, 5242880, array['image/jpeg'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- 저장소 권한: 첫 번째 폴더 이름이 내 user_id인 파일만 올리고 · 보고 · 지울 수 있어요.
drop policy if exists "본인 혈압 사진 올리기" on storage.objects;
create policy "본인 혈압 사진 올리기" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'bp-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "본인 혈압 사진 보기" on storage.objects;
create policy "본인 혈압 사진 보기" on storage.objects
  for select to authenticated
  using (bucket_id = 'bp-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "본인 혈압 사진 지우기" on storage.objects;
create policy "본인 혈압 사진 지우기" on storage.objects
  for delete to authenticated
  using (bucket_id = 'bp-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
