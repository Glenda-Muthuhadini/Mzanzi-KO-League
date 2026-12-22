begin;
do $$
declare
 staff uuid:=gen_random_uuid();
 player uuid:=gen_random_uuid();
 blocked boolean:=false;
 data jsonb;
begin
 insert into auth.users(id) values(staff),(player);
 insert into league.admins(user_id) values(staff);
 perform set_config('request.jwt.claim.sub',staff::text,true);
 execute 'set local role authenticated';
 perform public.save_profile('admin','{"name":"Staff Only","phone":"01234","photo":"data:image/jpeg;base64,/9j/AAAA"}');
 perform public.save_profile('admin','{"name":"Staff Only","phone":"01234"}');
 data:=public.league_snapshot();
 if data#>>'{profile,id}' is not null or data#>>'{adminProfile,name}' is distinct from 'Staff Only'
 or data#>>'{adminProfile,photo}' is null then raise exception 'admin profile isolation failed';end if;
 perform public.save_profile('player','{"name":"Public name","handle":"ID","platform":"Mobile","photo":"data:image/jpeg;base64,/9j/BBBB"}');
 data:=public.league_snapshot();
 if data#>>'{profile,name}' is distinct from 'Public name' or data#>>'{adminProfile,name}' is distinct from 'Staff Only'
 or data#>>'{profile,photo}' is distinct from 'data:image/jpeg;base64,/9j/BBBB' then raise exception 'player identity failed';end if;
 perform set_config('request.jwt.claim.sub',player::text,true);
 begin
 perform public.save_profile('admin','{"name":"Player","admin":true}');
 exception when raise_exception then blocked:=true;
 end;
 if not blocked or public.league_snapshot()::text like '%Staff Only%' then raise exception 'admin access failure';end if;
 perform public.save_profile('player','{"name":"Player","handle":"p","platform":"PC","admin":true}');
 if (public.league_snapshot()->>'admin')::boolean then raise exception 'self promotion';end if;
 execute 'reset role';
 delete from league.admins where user_id=staff;
 perform set_config('request.jwt.claim.sub',staff::text,true);
 if public.league_snapshot()::text like '%Staff Only%' then raise exception 'stale staff access';end if;
 perform set_config('request.jwt.claim.sub','',true);
 execute 'set local role anon';
 if public.league_snapshot()::text like '%data:image%' then raise exception 'anonymous data leak';end if;
 execute 'reset role';
end $$;
select 'passed' as profile_tests;
rollback;