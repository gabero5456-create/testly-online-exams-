-- Testly grade-language selection and administrator roster
alter table public.profiles add column if not exists language_track text;
alter table public.profiles drop constraint if exists profiles_language_track_check;
alter table public.profiles add constraint profiles_language_track_check
check (language_track is null or language_track in ('عربي','لغات'));
grant update (language_track) on public.profiles to authenticated;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_name text;
  v_role text;
  v_grade text;
  v_track text;
  v_language_track text;
begin
  v_name := coalesce(new.raw_user_meta_data ->> 'display_name', split_part(coalesce(new.email, ''), '@', 1));
  v_role := coalesce(new.raw_user_meta_data ->> 'account_type','student');
  v_grade := nullif(new.raw_user_meta_data ->> 'grade','');
  v_track := nullif(new.raw_user_meta_data ->> 'track','');
  v_language_track := nullif(new.raw_user_meta_data ->> 'language_track','');
  insert into public.profiles (id,display_name,grade,track,language_track,role)
  values (new.id,v_name,v_grade,v_track,v_language_track,'student')
  on conflict (id) do update set
    display_name=excluded.display_name,
    grade=coalesce(excluded.grade,public.profiles.grade),
    track=coalesce(excluded.track,public.profiles.track),
    language_track=coalesce(excluded.language_track,public.profiles.language_track);
  if v_role='teacher' then
    insert into public.teacher_requests(user_id,display_name,email)
    values(new.id,v_name,coalesce(new.email,''))
    on conflict(user_id) do nothing;
  end if;
  return new;
end;
$$;

create or replace function public.admin_list_users()
returns table (
  id uuid, display_name text, email text, role text, grade text,
  track text, language_track text, account_status text, created_at timestamptz
)
language plpgsql security definer set search_path = ''
as $$
begin
  if not (select public.is_admin()) then raise exception 'Admin access required'; end if;
  return query
    select p.id,p.display_name,u.email,p.role,p.grade,p.track,p.language_track,p.account_status,p.created_at
    from public.profiles p join auth.users u on u.id=p.id
    order by p.created_at desc limit 1000;
end;
$$;
revoke all on function public.admin_list_users() from public,anon;
grant execute on function public.admin_list_users() to authenticated;

create or replace function public.request_teacher_access()
returns text language plpgsql security definer set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_name text;
  v_email text;
  v_role text;
  v_status text;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select role,display_name into v_role,v_name from public.profiles where id=v_user;
  if v_role in ('admin','teacher') then return coalesce(v_role,''); end if;
  select email into v_email from auth.users where id=v_user;
  insert into public.teacher_requests(user_id,display_name,email)
  values(v_user,coalesce(v_name,''),coalesce(v_email,''))
  on conflict(user_id) do update
    set status='pending',requested_at=now(),reviewed_at=null,reviewed_by=null
    where public.teacher_requests.status='rejected';
  select status into v_status from public.teacher_requests where user_id=v_user;
  return coalesce(v_status,'pending');
end;
$$;
revoke all on function public.request_teacher_access() from public,anon;
grant execute on function public.request_teacher_access() to authenticated;
