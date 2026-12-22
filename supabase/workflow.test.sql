begin;
do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); staff uuid:=gen_random_uuid();
 tid uuid; mid uuid; payload jsonb; data jsonb; refid text; path text; expected boolean;
begin
insert into auth.users(id) values(a),(b),(staff);
insert into league.admin_invitations values(staff::text||'@example.invalid');
update auth.users set email=staff::text||'@example.invalid' where id=staff;
if exists(select from league.admins where user_id=staff) then raise exception 'unverified admin'; end if;
update auth.users set email_confirmed_at=now() where id=staff;
if not exists(select from league.admins where user_id=staff) then raise exception 'verification failed';end if;
perform set_config('request.jwt.claim.sub',staff::text,true);
perform public.save_settings(public.league_snapshot()->'settings');
perform public.league_action('create',jsonb_build_object('name','Rollback test','fee',10,'prize',15,'capacity',2,'platform','console','rules','KO','instructions','private destination','cutoff',now()+interval '1 day','starts_at',now()+interval '2 days'));
select target into tid from league.audit where actor=staff and action='create';
payload:=jsonb_build_object('id',tid);
for i in 1..2 loop
 perform set_config('request.jwt.claim.sub',(case when i=1 then a else b end)::text,true);
 perform public.league_action('profile',jsonb_build_object('name','Player'||i,'handle','handle','contact','private contact','platform','console'));
 expected:=false;
 begin perform public.league_action('close',payload); exception when raise_exception then expected:=true;end;
 if not expected then raise exception 'admin bypass'; end if;
 expected:=false;
 begin perform public.league_action('enter',payload); exception when raise_exception then expected:=true;end;
 if not expected then raise exception 'missing consent accepted';end if;
 expected:=false;
 begin
   perform public.league_action('enter',payload||jsonb_build_object('accepted',true,'terms','outdated','rules','KO'));
 exception when raise_exception then expected:=true;end;
 if not expected then raise exception 'stale consent accepted';end if;
 perform public.league_action('enter',payload||jsonb_build_object(
   'accepted',true,'terms',public.league_snapshot()#>>'{settings,terms}','rules','KO'));
 data:=public.league_snapshot();
 if data#>>'{events,0,entries,0,accepted_at}' is null or
    data#>>'{events,0,entries,0,accepted_terms}' is distinct from data#>>'{settings,terms}'
 then raise exception 'consent not recorded';end if;
 if jsonb_array_length(data#>'{events,0,entries}')<>1 or (data->>'admin')::boolean then raise exception 'cross player';end if;
 refid:=data#>>'{events,0,entries,0,ref}';
 path:=auth.uid()::text||'/'||refid||'/test.pdf';
 if not league.can_upload(path) then raise exception 'proof submission not allowed';end if;
 execute 'set local role authenticated';
if i=2 and exists(select from storage.objects where bucket_id='payment-proofs' and name<>path) then raise exception 'storage leaked'; end if;
insert into storage.objects(bucket_id,name,owner_id) values('payment-proofs',path,auth.uid()::text);
execute 'reset role';
 perform public.league_action('proof',payload||jsonb_build_object('proof',path,'date',current_date));
 perform set_config('request.jwt.claim.sub',staff::text,true);
 execute 'set local role authenticated';
if not exists(select from storage.objects where name=path and bucket_id='payment-proofs') then raise exception 'admin receipt unavailable'; end if;
execute 'reset role';
perform public.league_action('review',payload||jsonb_build_object('ref',refid,'status','Confirmed','note','test-'||tid||i,'checked',true));
end loop;
perform public.league_action('close',payload);
perform public.league_action('publish',payload);
select id into strict mid from league.matches where tournament=tid;
payload:=payload||jsonb_build_object('match',mid);
perform set_config('request.jwt.claim.sub',a::text,true);
perform public.league_action('report',payload||'{"own":3,"other":1}'::jsonb);
perform set_config('request.jwt.claim.sub',b::text,true);
data:=public.league_snapshot();
if data#>'{events,0,rounds,0,matches,0,reports}' <> '[null,null]'::jsonb then raise exception 'opponent leak'; end if;
perform public.league_action('report',payload||'{"own":1,"other":3}'::jsonb);
perform set_config('request.jwt.claim.sub',staff::text,true);
perform public.league_action('payout',payload||jsonb_build_object('ref',tid,'date',current_date,'status','Paid'));
perform public.save_settings((public.league_snapshot()->'settings')||jsonb_build_object('terms','Changed after entry'));
if exists(select from league.entries where tournament=tid and accepted_terms='Changed after entry')
then raise exception 'original agreement lost';end if;
perform set_config('request.jwt.claim.sub','',true);
data:=public.league_snapshot();
if data::text like '%private%' or data::text like '%test.pdf%' or data#>>'{events,0,status}' is distinct from 'Completed' then raise exception 'public data incorrect';end if;
end $$;
select 'passed' as workflow;
rollback;
