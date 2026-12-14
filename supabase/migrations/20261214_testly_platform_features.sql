-- Testly platform extensions and hardening
-- Apply after the initial Testly schema has been created.

alter table public.profiles
  add column if not exists grade text,
  add column if not exists track text,
  add column if not exists account_status text not null default 'active';

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('student','teacher','admin'));

create table if not exists public.teacher_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  display_name text not null,
  email text not null,
  requested_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id)
);
alter table public.teacher_requests enable row level security;

create table if not exists public.student_presence (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_seen_at timestamptz not null default now(),
  page text not null default 'home'
);
alter table public.student_presence enable row level security;

create table if not exists public.platform_error_logs (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  message text not null,
  stack text,
  page text not null default '/',
  created_at timestamptz not null default now()
);
alter table public.platform_error_logs enable row level security;

create table if not exists private.admin_bootstrap (
  id integer primary key generated always as identity,
  token_hash text not null,
  expires_at timestamptz not null,
  claimed_at timestamptz,
  claimed_by uuid references auth.users(id)
);
revoke all on private.admin_bootstrap from public, anon, authenticated;
insert into private.admin_bootstrap(token_hash,expires_at)
select '6fd1683fa6e97d524890fed7a46a51d3ebff42a92a3280d1ba7cc898d4d088e8',now()+interval '180 days'
where not exists (select 1 from private.admin_bootstrap where token_hash='6fd1683fa6e97d524890fed7a46a51d3ebff42a92a3280d1ba7cc898d4d088e8');

create index if not exists teacher_requests_status_idx on public.teacher_requests(status, requested_at desc);
create index if not exists student_presence_last_seen_idx on public.student_presence(last_seen_at desc);
create index if not exists platform_error_logs_created_idx on public.platform_error_logs(created_at desc);

-- A new account always starts as a student. Teacher access is a separate approval request.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_name text;
  v_role text;
  v_grade text;
  v_track text;
begin
  v_name := coalesce(new.raw_user_meta_data ->> 'display_name', split_part(coalesce(new.email, ''), '@', 1));
  v_role := coalesce(new.raw_user_meta_data ->> 'account_type','student');
  v_grade := nullif(new.raw_user_meta_data ->> 'grade','');
  v_track := nullif(new.raw_user_meta_data ->> 'track','');
  insert into public.profiles (id, display_name, grade, track, role)
  values (new.id, v_name, v_grade, v_track, 'student')
  on conflict (id) do update set
    display_name=excluded.display_name,
    grade=coalesce(excluded.grade,public.profiles.grade),
    track=coalesce(excluded.track,public.profiles.track);
  if v_role = 'teacher' then
    insert into public.teacher_requests(user_id,display_name,email)
    values(new.id,v_name,coalesce(new.email,''))
    on conflict(user_id) do nothing;
  end if;
  return new;
end;
$function$;

drop policy if exists "Users create own teacher request" on public.teacher_requests;
create policy "Users create own teacher request" on public.teacher_requests
for insert to authenticated with check (user_id=(select auth.uid()));
drop policy if exists "Users read own teacher request" on public.teacher_requests;
create policy "Users read own teacher request" on public.teacher_requests
for select to authenticated using (user_id=(select auth.uid()) or (select public.is_admin()));
drop policy if exists "Admins manage teacher requests" on public.teacher_requests;
create policy "Admins manage teacher requests" on public.teacher_requests
for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Users maintain own presence" on public.student_presence;
create policy "Users maintain own presence" on public.student_presence
for all to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
drop policy if exists "Admins read all presence" on public.student_presence;
create policy "Admins read all presence" on public.student_presence
for select to authenticated using ((select public.is_admin()));

drop policy if exists "Admins read all profiles" on public.profiles;
create policy "Admins read all profiles" on public.profiles
for select to authenticated using ((select public.is_admin()));
drop policy if exists "Admins update profiles" on public.profiles;
create policy "Admins update profiles" on public.profiles
for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Teachers create their own exams" on public.exams;
create policy "Teachers create their own exams" on public.exams
for insert to authenticated with check (
  created_by=(select auth.uid())
  and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='teacher')
);
drop policy if exists "Teachers manage their own exams" on public.exams;
create policy "Teachers manage their own exams" on public.exams
for update to authenticated
using (created_by=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='teacher'))
with check (created_by=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='teacher'));
drop policy if exists "Teachers read their own exams" on public.exams;
create policy "Teachers read their own exams" on public.exams
for select to authenticated using (
  created_by=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='teacher')
);

-- Protect profile roles and system-managed attempt scores from client-side updates.
revoke insert, update on public.profiles from anon, authenticated;
grant update (display_name,avatar_url,grade,track) on public.profiles to authenticated;

revoke insert, update, delete on public.exam_attempts from authenticated;
grant select on public.exam_attempts to authenticated;
grant insert (exam_id,student_id) on public.exam_attempts to authenticated;

revoke all on public.attempt_answers from authenticated;
grant select on public.attempt_answers to authenticated;
grant insert (attempt_id,question_id,selected_option_id,updated_at) on public.attempt_answers to authenticated;
grant update (selected_option_id,updated_at) on public.attempt_answers to authenticated;

drop policy if exists "Students save answers only during their active attempts" on public.attempt_answers;
create policy "Students save answers only during their active attempts"
on public.attempt_answers for insert to authenticated with check (
  exists (
    select 1 from public.exam_attempts a join public.exams e on e.id=a.exam_id
    where a.id=attempt_id and a.student_id=(select auth.uid()) and a.status='in_progress'
      and now() < a.started_at + make_interval(mins=>e.duration_minutes)
  )
  and exists(select 1 from public.questions q where q.id=question_id and q.exam_id=(select a.exam_id from public.exam_attempts a where a.id=attempt_id))
);
drop policy if exists "Students update answers only during their active attempts" on public.attempt_answers;
create policy "Students update answers only during their active attempts"
on public.attempt_answers for update to authenticated
using (
  exists (
    select 1 from public.exam_attempts a join public.exams e on e.id=a.exam_id
    where a.id=attempt_id and a.student_id=(select auth.uid()) and a.status='in_progress'
      and now() < a.started_at + make_interval(mins=>e.duration_minutes)
  )
)
with check (
  exists (
    select 1 from public.exam_attempts a join public.exams e on e.id=a.exam_id
    where a.id=attempt_id and a.student_id=(select auth.uid()) and a.status='in_progress'
      and now() < a.started_at + make_interval(mins=>e.duration_minutes)
  )
);

create or replace function public.admin_create_question(
  p_exam_id uuid,p_body text,p_options jsonb,p_correct_option_id text,
  p_points numeric default 1,p_explanation text default ''
)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare v_id uuid; v_allowed boolean;
begin
  select (select public.is_admin()) or exists(
    select 1 from public.exams e join public.profiles p on p.id=e.created_by
    where e.id=p_exam_id and e.created_by=(select auth.uid()) and p.role='teacher'
  ) into v_allowed;
  if not coalesce(v_allowed,false) then raise exception 'Admin or approved teacher access required'; end if;
  if jsonb_typeof(p_options)<>'array' or jsonb_array_length(p_options)<2 then raise exception 'At least two options are required'; end if;
  if not exists(select 1 from jsonb_array_elements(p_options) option where option->>'id'=p_correct_option_id) then raise exception 'Correct option must exist in options'; end if;
  insert into public.questions(exam_id,body,options,points,position,explanation)
  values(p_exam_id,p_body,p_options,p_points,coalesce((select max(position)+1 from public.questions where exam_id=p_exam_id),1),coalesce(p_explanation,''))
  returning id into v_id;
  insert into private.answer_keys(question_id,correct_option_id) values(v_id,p_correct_option_id);
  return v_id;
end;
$$;
revoke all on function public.admin_create_question(uuid,text,jsonb,text,numeric,text) from public,anon;
grant execute on function public.admin_create_question(uuid,text,jsonb,text,numeric,text) to authenticated;

create or replace function public.admin_review_teacher_request(p_request_id uuid,p_decision text)
returns void language plpgsql security definer set search_path = ''
as $$
declare v_user uuid;
begin
  if not (select public.is_admin()) then raise exception 'Admin access required'; end if;
  if p_decision not in ('approved','rejected') then raise exception 'Invalid decision'; end if;
  select user_id into v_user from public.teacher_requests where id=p_request_id for update;
  if v_user is null then raise exception 'Request not found'; end if;
  update public.teacher_requests set status=p_decision,reviewed_at=now(),reviewed_by=(select auth.uid()) where id=p_request_id;
  update public.profiles set role=case when p_decision='approved' then 'teacher' else 'student' end where id=v_user;
end;
$$;
revoke all on function public.admin_review_teacher_request(uuid,text) from public,anon;
grant execute on function public.admin_review_teacher_request(uuid,text) to authenticated;

create or replace function public.claim_initial_admin(p_token text)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare v_bootstrap private.admin_bootstrap%rowtype;
begin
  if (select auth.uid()) is null then raise exception 'Sign in required'; end if;
  if exists(select 1 from public.profiles where role='admin') then raise exception 'An administrator already exists'; end if;
  select * into v_bootstrap from private.admin_bootstrap where claimed_at is null and expires_at>now() order by id desc limit 1 for update;
  if not found then raise exception 'Admin setup token expired or already used'; end if;
  if encode(extensions.digest(convert_to(coalesce(p_token,''),'UTF8'),'sha256'),'hex')<>v_bootstrap.token_hash then raise exception 'Invalid admin setup token'; end if;
  update public.profiles set role='admin' where id=(select auth.uid());
  update private.admin_bootstrap set claimed_at=now(),claimed_by=(select auth.uid()) where id=v_bootstrap.id;
  return true;
end;
$$;
revoke all on function public.claim_initial_admin(text) from public,anon;
grant execute on function public.claim_initial_admin(text) to authenticated;

insert into public.subjects(name,slug,description,color,is_active) values
('اللغة العربية','arabic','اللغة العربية','violet',true),
('اللغة الإنجليزية','english','اللغة الإنجليزية','indigo',true),
('الحساب','arithmetic','الحساب','cyan',true),
('العلوم','science','العلوم','green',true),
('الدراسات','social-studies','الدراسات','orange',true),
('التاريخ','history','التاريخ','orange',true),
('الجغرافيا','geography','الجغرافيا','cyan',true),
('الرياضيات','mathematics','الرياضيات','indigo',true),
('العلوم المتكاملة','integrated-science','العلوم المتكاملة','green',true),
('الفلسفة والمنطق','philosophy-logic','الفلسفة والمنطق','violet',true),
('علم النفس والاجتماع','psychology-sociology','علم النفس والاجتماع','pink',true),
('الكيمياء','chemistry','الكيمياء','green',true),
('الفيزياء','physics','الفيزياء','cyan',true),
('الأحياء','biology','الأحياء','green',true),
('الرياضيات البحتة','pure-math','الرياضيات البحتة','indigo',true),
('الرياضيات التطبيقية','applied-math','الرياضيات التطبيقية','blue',true),
('الساينس','science-en','Science','green',true),
('الماث','math-en','Math','indigo',true),
('الإحصاء','statistics','الإحصاء','orange',true)
on conflict (slug) do update set name=excluded.name,is_active=true;
update public.subjects set is_active=false where slug='math' and id <> (select id from public.subjects where slug='mathematics' limit 1);

revoke all on public.platform_error_logs from anon,authenticated;
grant insert (user_id,message,stack,page) on public.platform_error_logs to authenticated;
grant select on public.platform_error_logs to authenticated;
drop policy if exists "Users report their own client errors" on public.platform_error_logs;
create policy "Users report their own client errors" on public.platform_error_logs
for insert to authenticated with check (user_id=(select auth.uid()));
drop policy if exists "Admins read client errors" on public.platform_error_logs;
create policy "Admins read client errors" on public.platform_error_logs
for select to authenticated using ((select public.is_admin()));
