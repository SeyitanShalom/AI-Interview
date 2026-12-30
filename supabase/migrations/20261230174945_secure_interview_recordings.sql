-- Keep candidate recordings and uploaded resumes behind authenticated access.
update storage.buckets
set public = false
where id in ('interview-recordings', 'resumes');

drop policy if exists "interview_recordings_select_public" on storage.objects;
drop policy if exists "interview_recordings_select_own_folder" on storage.objects;
create policy "interview_recordings_select_own_folder"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'interview-recordings'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "resumes_select_public" on storage.objects;
drop policy if exists "resumes_select_own_folder" on storage.objects;
create policy "resumes_select_own_folder"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'resumes'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
