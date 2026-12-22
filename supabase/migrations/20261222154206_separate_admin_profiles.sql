-- Staff details are private to the verified administrator. A player record is optional.
create table league.admin_profiles (
  user_id uuid primary key references league.admins(user_id) on delete cascade,
  name text not null check (length(name) between 1 and 100 and name ~ '[^[:space:]]'),
  phone text check (length(phone) <= 30),
  photo text
);
alter table league.admin_profiles enable row level security;
revoke all on league.admin_profiles from public, anon, authenticated;

-- Small, account-only JPEG thumbnails, never included in public bracket names.
create domain league.thumbnail as text check (
  value is null or (length(value) <= 32768 and value ~ '^data:image/jpeg;base64,/9j/[A-Za-z0-9+/]+=*$')
);
alter table league.admin_profiles alter column photo type league.thumbnail;
alter table league.players add column photo league.thumbnail;

create function league.my_admin_profile() returns jsonb
language sql stable security definer set search_path='' as $$
  select to_jsonb(p)-'user_id' from league.admin_profiles p
  where user_id=auth.uid() and league.is_admin()
$$;

create or replace function public.league_snapshot() returns jsonb
language sql stable security invoker set search_path='' as $$
  select league.snapshot() || jsonb_build_object(
    'settings',league.information(), 'adminProfile',league.my_admin_profile()
  )
$$;

create function league.save_profile(kind text, details jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Sign in first'; end if;
  if kind='admin' then
    if not league.is_admin() then raise exception 'Administrator required'; end if;
    insert into league.admin_profiles(user_id,name,phone,photo)
    values(uid,trim(details->>'name'),nullif(trim(details->>'phone'),''),details->>'photo')
    on conflict(user_id) do update set name=excluded.name,phone=excluded.phone,
      photo=case when details ? 'photo' then excluded.photo else league.admin_profiles.photo end;
  elsif kind='player' then
    perform league.act('profile',details);
    if details ? 'photo' then
      update league.players set photo=details->>'photo' where user_id=uid;
    end if;
  else
    raise exception 'Unknown profile type';
  end if;
end $$;

create function public.save_profile(kind text, details jsonb) returns void
language sql security invoker set search_path='' as $$ select league.save_profile(kind,details) $$;
revoke all on function league.my_admin_profile(),league.save_profile(text,jsonb),public.save_profile(text,jsonb)
  from public,anon,authenticated;
grant execute on function league.my_admin_profile() to anon,authenticated;
grant execute on function league.save_profile(text,jsonb),public.save_profile(text,jsonb) to authenticated;
