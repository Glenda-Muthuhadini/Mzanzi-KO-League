create schema league;
revoke all on schema league from public, anon, authenticated;
grant usage on schema league to anon,authenticated;
alter default privileges in schema league revoke execute on functions from public;
create table league.admins (user_id uuid primary key references auth.users on delete cascade);
create table league.players (
 id uuid primary key default gen_random_uuid(), user_id uuid unique not null references auth.users,
 name text not null check(length(trim(name)) between 1 and 30),
 handle text not null check(length(trim(handle)) between 1 and 30),
 platform text not null check(length(trim(platform)) between 1 and 30),
 contact text check(length(contact)<=30)
);
create table league.tournaments (
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(trim(name)) between 1 and 50),
 platform text not null check(length(trim(platform)) between 1 and 40),
 rules text not null check(length(trim(rules)) between 1 and 4000),
 instructions text check(length(instructions)<=1000),
 capacity int not null check(capacity between 2 and 64),
 fee int not null check(fee>=0), prize int not null check(prize>=0),
 cutoff timestamptz not null, starts_at timestamptz not null check(starts_at>cutoff),
 status text not null default 'Open' check(status in ('Open','Closed','In Progress','Completed')),
 winner uuid references league.players,
 check(fee=0 or coalesce(length(trim(instructions)),0)>0)
);
create table league.entries (
 ref text primary key default ('KO-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))),
 tournament uuid not null references league.tournaments, player uuid not null references league.players,
 unique(tournament,player), created timestamptz not null default clock_timestamp(),
 status text not null check(status in ('Awaiting payment','Pending','Confirmed','Resubmit','Rejected')),
 date date, proof text unique, note text, bank_id text unique
);
create index entries_player on league.entries(player);
create table league.rounds (
 tournament uuid references league.tournaments, num int, label text not null, byes uuid[] not null,
 primary key(tournament,num)
);
create table league.matches (
 id uuid primary key default gen_random_uuid(), tournament uuid not null, num int not null, pos int not null,
 unique(tournament,num,pos),foreign key(tournament,num) references league.rounds,
 players uuid[] not null, deadline timestamptz not null, status text not null default 'Scheduled',
 score int[],winner uuid references league.players, statement text,reason text
);
create table league.reports (
 match uuid references league.matches,player uuid references league.players,
 score int[] not null,submitted timestamptz default now(),primary key(match,player)
);
create table league.payouts (
 tournament uuid primary key references league.tournaments,amount int not null,
 status text not null default 'Pending',date date, ref text
);
create unique index paid_once on league.payouts(ref) where status='Paid';
create table league.audit (
 seq bigint generated always as identity primary key, actor uuid not null, at timestamptz default now(),
 action text not null, target uuid, detail jsonb
);
do $$ declare tab text; begin
 for tab in select tablename from pg_tables where schemaname='league' loop
 execute format('alter table league.%I enable row level security',tab);
 end loop;
end $$;
revoke all on all tables in schema league from public, anon, authenticated;
create function league.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from league.admins where user_id=auth.uid())
$$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('payment-proofs','payment-proofs',false,5242880,array['image/jpeg','image/png','application/pdf']);
create policy upload_own on storage.objects for insert to authenticated with check (
 bucket_id='payment-proofs' and (storage.foldername(name))[1]=(select auth.uid())::text
 and lower(storage.extension(name)) in ('jpg','jpeg','png','pdf')
);
create policy read_proof on storage.objects for select to authenticated using (
 bucket_id='payment-proofs' and ((storage.foldername(name))[1]=(select auth.uid())::text or (select league.is_admin()))
);

-- Called inside the tournament lock. The first partial round reduces the field to a power of two.
create function league.draw(t league.tournaments, ids uuid[], n int) returns void
language plpgsql set search_path='' as $$
declare
 total int:=cardinality(ids); base int:=2; pairs int; title text;
begin
 if total<2 or total is null then raise exception 'At least two confirmed players required'; end if;
 while base*2<=total loop base:=base*2; end loop;
 pairs:=case when total=base then base/2 else total-base end;
 title:=case when base<total then 'Play-in' when base=2 then 'Final' when base=4 then 'Semi-finals'
 when base=8 then 'Quarter-finals' else 'Round of '||base end;
 insert into league.rounds values(t.id,n,title,ids[pairs*2+1:total]);
 insert into league.matches(tournament,num,pos,players,deadline)
 select t.id,n,i,ids[i*2-1:i*2],t.starts_at+n*interval '24 hours' from generate_series(1,pairs) i;
end $$;

create function league.act(op text, args jsonb) returns void language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid(); admin boolean:=league.is_admin(); pid uuid;
 t league.tournaments; e league.entries; m league.matches;
 decision text:=args->>'status'; note text:=nullif(trim(args->>'note'),'');
 dt date; proof_path text; ids uuid[]; scores int[]; other int[]; champ uuid; details jsonb:='{}';
begin
 if uid is null then raise exception 'Sign in first'; end if;
 select id into pid from league.players where user_id=uid;
 if op not in ('profile','enter','proof','report','dispute') and not admin then raise exception 'Administrator required'; end if;
 if op='profile' then
  insert into league.players(user_id,name,handle,platform,contact)
  values(uid,trim(args->>'name'),trim(args->>'handle'),trim(args->>'platform'),args->>'contact')
  on conflict(user_id) do update set name=excluded.name,handle=excluded.handle,platform=excluded.platform,contact=excluded.contact;
  return;
 elsif op='create' then
  if (args->>'cutoff')::timestamptz<=now() then raise exception 'Choose a future closing time'; end if;
  insert into league.tournaments(name,platform,rules,instructions,capacity,fee,prize,cutoff,starts_at)
  values(args->>'name',args->>'platform',args->>'rules',args->>'instructions',(args->>'capacity')::int,
   (args->>'fee')::int,(args->>'prize')::int,(args->>'cutoff')::timestamptz,(args->>'starts_at')::timestamptz)
   returning * into t;
 else
  select * into strict t from league.tournaments where id=(args->>'id')::uuid for update;
  if op='enter' then
   if pid is null then raise exception 'Save your profile on the dashboard before entering'; end if;
   if t.status<>'Open' or t.cutoff<=now() or
    (select count(*) from league.entries where tournament=t.id and status='Confirmed')>=t.capacity
    then raise exception 'Registration closed or full'; end if;
   insert into league.entries(tournament,player,status) values(t.id,pid,case when t.fee=0 then 'Confirmed' else 'Awaiting payment' end);
  elsif op='proof' then
   proof_path:=args->>'proof'; dt:=(args->>'date')::date;
   if t.status<>'Open' or t.cutoff<=now() or dt is null or dt>(now() at time zone 'Africa/Johannesburg')::date
    or not exists(select 1 from storage.objects o where o.bucket_id='payment-proofs' and o.name=proof_path and o.owner_id=uid::text and split_part(o.name,'/',1)=uid::text)
    then raise exception 'Invalid proof, date or registration period'; end if;
   update league.entries set proof=proof_path,date=dt,status='Pending',note=null
    where tournament=t.id and player=pid and status in ('Awaiting payment','Resubmit');
   if not found then raise exception 'Entry cannot accept proof'; end if;
  elsif op='review' then
   select * into strict e from league.entries where tournament=t.id and ref=args->>'ref' and status='Pending';
   if t.status not in ('Open','Closed') or e.player=pid or note is null or length(note)>120 or decision not in ('Confirmed','Rejected','Resubmit') then raise exception 'Invalid payment decision or self-review'; end if;
   if decision='Confirmed' and ((args->>'checked')::boolean is not true or
    (select count(*) from league.entries where tournament=t.id and status='Confirmed')>=t.capacity)
    then raise exception 'Bank check required or capacity reached'; end if;
   update league.entries set status=decision,bank_id=case when decision='Confirmed' then upper(note) end,
    note=case when decision<>'Confirmed' then note end where ref=e.ref;
   details:=jsonb_build_object('ref',e.ref,'status',decision,'note',note,'proof',e.proof);
  elsif op='close' and t.status='Open' then
   update league.tournaments set status='Closed' where id=t.id;
  elsif op='open' and t.status='Closed' and t.cutoff>now() then
   update league.tournaments set status='Open' where id=t.id;
  elsif op='publish' and t.status='Closed' then
   if exists(select 1 from league.entries where tournament=t.id and status='Pending') then raise exception 'Review pending payments first'; end if;
   select array_agg(player order by created,ref) into ids from league.entries where tournament=t.id and status='Confirmed';
   perform league.draw(t,ids,1);
   update league.tournaments set status='In Progress' where id=t.id;
  elsif op in ('dispute','report','resolve') and t.status='In Progress' then
   select * into strict m from league.matches where tournament=t.id and id=(args->>'match')::uuid and winner is null;
   if op='resolve' then
    if m.status<>'Disputed' or pid=any(m.players) or note is null then raise exception 'Independent review and reason required'; end if;
   elsif pid is null or not(pid=any(m.players)) or m.status='Disputed' then raise exception 'Match unavailable'; end if;
   details:=jsonb_build_object('match',m.id,'note',note);
   if op='dispute' then
    if note is null then raise exception 'Statement required'; end if;
    update league.matches set statement=note,status='Disputed' where id=m.id;
   else
    scores:=array[(args->>'own')::int,(args->>'other')::int];
    if scores[1] is null or scores[2] is null or scores[1]=scores[2] or least(scores[1],scores[2])<0 or greatest(scores[1],scores[2])>99 then raise exception 'Provide a winning score including tie-breaks'; end if;
    if op='report' then
     if pid=m.players[2] then scores:=array[scores[2],scores[1]]; end if;
     insert into league.reports(match,player,score) values(m.id,pid,scores);
     select score into other from league.reports where match=m.id and player<>pid;
     if other is distinct from scores then
      update league.matches set status=case when other is null then 'Awaiting opponent' else 'Disputed' end where id=m.id;
      scores:=null;
     end if;
    end if;
    if scores is not null then
     champ:=m.players[case when scores[1]>scores[2] then 1 else 2 end];
     update league.matches set winner=champ,score=scores,reason=case when op='resolve' then note end,
       status=case when op='resolve' then 'Resolved' else 'Confirmed' end where id=m.id;
     if not exists(select 1 from league.matches where tournament=t.id and num=m.num and winner is null) then
      select array_agg(winner order by pos) into ids from league.matches where tournament=t.id and num=m.num;
      ids:=ids||(select byes from league.rounds where tournament=t.id and num=m.num);
      if cardinality(ids)=1 then
       update league.tournaments set winner=champ,status='Completed' where id=t.id;
       insert into league.payouts(tournament,amount) values(t.id,t.prize);
      else perform league.draw(t,ids,m.num+1); end if;
     end if;
    end if;
   end if;
  elsif op='payout' and t.status='Completed' then
   dt:=(args->>'date')::date;
   if decision is null or decision not in ('Paid','Failed') or t.winner=pid or nullif(trim(args->>'ref'),'') is null
    or dt is null or dt>(now() at time zone 'Africa/Johannesburg')::date then raise exception 'Invalid transfer or self-review'; end if;
   update league.payouts set status=decision,date=dt,ref=upper(trim(args->>'ref')) where tournament=t.id and status<>'Paid';
   if not found then raise exception 'Payout already recorded'; end if;
   details:=jsonb_build_object('status',decision,'ref',args->>'ref','date',dt);
  else raise exception 'Action unavailable for this tournament'; end if;
 end if;
 insert into league.audit(actor,action,target,detail) values(uid,op,t.id,details);
end $$;

create function league.snapshot() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
 admin boolean:=league.is_admin(); me league.players;
begin
 select * into me from league.players where user_id=auth.uid();
 return jsonb_build_object(
 'admin',admin,'profile',to_jsonb(me)-'user_id',
 'names',coalesce((select jsonb_object_agg(p.id,p.name) from league.players p where admin or p.id=me.id or
 exists(select 1 from league.entries e join league.tournaments x on x.id=e.tournament
 where e.player=p.id and e.status='Confirmed' and x.status in ('In Progress','Completed'))),'{}'),
 'log',case when admin then (select coalesce(jsonb_agg(jsonb_build_object('time',a.at,'action',concat_ws(' · ',a.action,t.name,a.detail->>'ref',a.detail->>'status',a.actor)) order by a.seq desc),'[]')
 from (select * from league.audit order by seq desc limit 100) a join league.tournaments t on a.target=t.id) else '[]'::jsonb end,
 'events',coalesce((select jsonb_agg((to_jsonb(t)-'instructions')||jsonb_build_object(
 'instructions',case when admin or exists(select 1 from league.entries e where e.tournament=t.id and e.player=me.id) then t.instructions end,
 'confirmed',(select count(*) from league.entries e where e.tournament=t.id and e.status='Confirmed'),
 'payout',(select case when admin then to_jsonb(pay) when me.id=t.winner then jsonb_build_object('status',pay.status) end from league.payouts pay where pay.tournament=t.id),
 'entries',coalesce((select jsonb_agg(case when admin then to_jsonb(e)||jsonb_build_object('transaction',e.bank_id) else to_jsonb(e)-'bank_id'-'proof' end order by e.created)
 from league.entries e where e.tournament=t.id and (admin or e.player=me.id)),'[]'),
 'rounds',coalesce((select jsonb_agg(jsonb_build_object('label',r.label,'byes',r.byes,'matches',
 (select jsonb_agg((to_jsonb(m)-'statement'-'reason')||jsonb_build_object('label',r.label,
 'statement',case when admin or me.id=any(m.players) then m.statement end,
 'reason',case when admin or me.id=any(m.players) then m.reason end,
 'reports',(select jsonb_agg((select rep.score from league.reports rep where rep.match=m.id and rep.player=m.players[i] and
 (rep.player=me.id or (admin and not coalesce(me.id=any(m.players),false)))) order by i) from generate_series(1,2) i)
 ) order by m.pos) from league.matches m where m.tournament=t.id and m.num=r.num)) order by r.num)
 from league.rounds r where r.tournament=t.id),'[]')
 ) order by t.status='Completed',t.starts_at) from league.tournaments t),'[]'));
end $$;

-- Keep elevated functions out of the exposed API schema.
revoke execute on all functions in schema league from public,anon,authenticated;
grant execute on function league.is_admin(),league.act(text,jsonb) to authenticated;
grant execute on function league.snapshot() to anon,authenticated;
create function public.league_snapshot() returns jsonb language sql stable security invoker set search_path='' as $$ select league.snapshot() $$;
create function public.league_action(op text,args jsonb) returns void language sql security invoker set search_path='' as $$ select league.act(op,args) $$;
revoke all on function public.league_action(text,jsonb),public.league_snapshot() from public,anon,authenticated;
grant execute on function public.league_action(text,jsonb) to authenticated;
grant execute on function public.league_snapshot() to anon,authenticated;
