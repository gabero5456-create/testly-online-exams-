drop policy if exists "Subjects readable by everyone and manageable by admins" on public.subjects;
create policy "Active subjects readable by everyone" on public.subjects
for select to anon, authenticated using (is_active = true);
create policy "Admins can read all subjects" on public.subjects
for select to authenticated using ((select public.is_admin()));

drop policy if exists "Published exams readable and admins see all" on public.exams;
create policy "Published exams readable by everyone" on public.exams
for select to anon, authenticated using (is_published = true);
create policy "Admins can read all exams" on public.exams
for select to authenticated using ((select public.is_admin()));

drop policy if exists "Published exam questions readable and admins see all" on public.questions;
create policy "Published exam questions readable by everyone" on public.questions
for select to anon, authenticated using (
  exists (select 1 from public.exams e where e.id = questions.exam_id and e.is_published = true)
);
create policy "Admins can read all questions" on public.questions
for select to authenticated using ((select public.is_admin()));
