create or replace function public.get_my_weekly_points()
returns numeric
language sql
stable
security invoker
set search_path = ''
as $function$
  select coalesce(sum(a.score), 0)::numeric
  from public.exam_attempts a
  where a.student_id = (select auth.uid())
    and a.status = 'submitted'
    and a.submitted_at >= date_trunc('week', now());
$function$;

revoke all on function public.get_my_weekly_points() from public, anon;
grant execute on function public.get_my_weekly_points() to authenticated;