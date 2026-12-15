alter table public.subjects add column if not exists icon_url text;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('subject-icons','subject-icons',true,2097152,array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public=true,file_size_limit=2097152,allowed_mime_types=array['image/png','image/jpeg','image/webp'];

drop policy if exists "Public can read subject icons" on storage.objects;
create policy "Public can read subject icons" on storage.objects
for select to public using (bucket_id='subject-icons');

drop policy if exists "Admins upload subject icons" on storage.objects;
create policy "Admins upload subject icons" on storage.objects
for insert to authenticated with check (bucket_id='subject-icons' and (select public.is_admin()));

drop policy if exists "Admins update subject icons" on storage.objects;
create policy "Admins update subject icons" on storage.objects
for update to authenticated
using (bucket_id='subject-icons' and (select public.is_admin()))
with check (bucket_id='subject-icons' and (select public.is_admin()));

drop policy if exists "Admins delete subject icons" on storage.objects;
create policy "Admins delete subject icons" on storage.objects
for delete to authenticated using (bucket_id='subject-icons' and (select public.is_admin()));

update public.subjects set icon_url='/subject-icons/arabic.webp' where slug='arabic';
update public.subjects set icon_url='/subject-icons/english.webp' where slug='english';
update public.subjects set icon_url='/subject-icons/account.webp' where slug='arithmetic';
update public.subjects set icon_url='/subject-icons/math.webp' where slug in ('math-en','math','mathematics');
update public.subjects set icon_url='/subject-icons/science.webp' where slug='science';
update public.subjects set icon_url='/subject-icons/science-en.webp' where slug='science-en';
update public.subjects set icon_url='/subject-icons/social-studies.webp' where slug='social-studies';
update public.subjects set icon_url='/subject-icons/history.webp' where slug='history';
update public.subjects set icon_url='/subject-icons/integrated-science.webp' where slug='integrated-science';
update public.subjects set icon_url='/subject-icons/philosophy.webp' where slug='philosophy-logic';
