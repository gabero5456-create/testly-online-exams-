-- Quorix release: untimed exams, weekly student points, and safe public aggregates.
-- Answer ownership and in-progress status remain enforced; only elapsed-time restrictions are removed.

drop policy if exists "Students save answers only during their active attempts" on public.attempt_answers;
create policy "Students save answers during their active attempts"
on public.attempt_answers for insert to authenticated
with check (
  exists (
    select 1
    from public.exam_attempts a
    join public.questions q on q.exam_id = a.exam_id
    where a.id = attempt_answers.attempt_id
      and a.student_id = (select auth.uid())
      and a.status = 'in_progress'
      and q.id = attempt_answers.question_id
  )
);

drop policy if exists "Students update answers only during their active attempts" on public.attempt_answers;
create policy "Students update answers during their active attempts"
on public.attempt_answers for update to authenticated
using (
  exists (
    select 1
    from public.exam_attempts a
    where a.id = attempt_answers.attempt_id
      and a.student_id = (select auth.uid())
      and a.status = 'in_progress'
  )
)
with check (
  exists (
    select 1
    from public.exam_attempts a
    join public.questions q on q.exam_id = a.exam_id
    where a.id = attempt_answers.attempt_id
      and a.student_id = (select auth.uid())
      and a.status = 'in_progress'
      and q.id = attempt_answers.question_id
  )
);

create or replace function public.get_weekly_leaderboard()
returns table (student_id uuid, display_name text, grade text, points numeric)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p.id, p.display_name, p.grade, coalesce(sum(a.score), 0)::numeric as points
  from public.profiles p
  join public.exam_attempts a on a.student_id = p.id
  where p.role = 'student'
    and a.status = 'submitted'
    and a.submitted_at >= date_trunc('week', now())
  group by p.id, p.display_name, p.grade
  order by points desc, max(a.submitted_at) desc, p.display_name asc
  limit 3;
$$;

create or replace function public.get_public_platform_stats()
returns table (question_count bigint, student_count bigint)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    (select count(*) from public.questions)::bigint,
    (select count(*) from public.profiles where role = 'student')::bigint;
$$;

create or replace function public.get_my_weekly_points()
returns numeric
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(sum(a.score), 0)::numeric
  from public.exam_attempts a
  where a.student_id = (select auth.uid())
    and a.status = 'submitted'
    and a.submitted_at >= date_trunc('week', now());
$$;

revoke all on function public.get_weekly_leaderboard() from public, anon, authenticated;
revoke all on function public.get_public_platform_stats() from public, anon, authenticated;
revoke all on function public.get_my_weekly_points() from public, anon, authenticated;
grant execute on function public.get_weekly_leaderboard() to anon, authenticated;
grant execute on function public.get_public_platform_stats() to anon, authenticated;
grant execute on function public.get_my_weekly_points() to authenticated;
