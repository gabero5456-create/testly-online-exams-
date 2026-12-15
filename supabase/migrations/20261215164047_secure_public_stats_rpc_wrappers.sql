create or replace function private.get_public_platform_stats_internal()
returns table(question_count bigint, student_count bigint)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    (select count(*) from public.questions)::bigint,
    (select count(*) from public.profiles where role = 'student')::bigint;
$function$;

create or replace function private.get_weekly_leaderboard_public_internal()
returns table(display_name text, grade text, points numeric, rank_no bigint)
language sql
stable
security definer
set search_path = ''
as $function$
  select ranked.display_name, ranked.grade, ranked.points, ranked.rank_no
  from (
    select
      coalesce(nullif(split_part(trim(p.display_name), ' ', 1), ''), 'طالب') as display_name,
      p.grade,
      coalesce(sum(a.score), 0)::numeric as points,
      row_number() over (
        order by coalesce(sum(a.score), 0) desc, max(a.submitted_at) desc, p.display_name asc
      ) as rank_no
    from public.profiles p
    join public.exam_attempts a on a.student_id = p.id
    where p.role = 'student'
      and p.account_status = 'active'
      and a.status = 'submitted'
      and a.submitted_at >= date_trunc('week', now())
    group by p.id, p.display_name, p.grade
  ) ranked
  where ranked.rank_no <= 3
  order by ranked.rank_no;
$function$;

revoke all on function private.get_public_platform_stats_internal() from public;
revoke all on function private.get_weekly_leaderboard_public_internal() from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.get_public_platform_stats_internal() to anon, authenticated;
grant execute on function private.get_weekly_leaderboard_public_internal() to anon, authenticated;

create or replace function public.get_public_platform_stats()
returns table(question_count bigint, student_count bigint)
language sql
stable
security invoker
set search_path = ''
as $function$
  select * from private.get_public_platform_stats_internal();
$function$;

create or replace function public.get_weekly_leaderboard_public()
returns table(display_name text, grade text, points numeric, rank_no bigint)
language sql
stable
security invoker
set search_path = ''
as $function$
  select * from private.get_weekly_leaderboard_public_internal();
$function$;

revoke all on function public.get_public_platform_stats() from public;
revoke all on function public.get_weekly_leaderboard_public() from public;
grant execute on function public.get_public_platform_stats() to anon, authenticated;
grant execute on function public.get_weekly_leaderboard_public() to anon, authenticated;