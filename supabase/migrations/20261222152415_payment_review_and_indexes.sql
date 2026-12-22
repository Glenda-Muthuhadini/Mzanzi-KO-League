create or replace function league.act(op text, args jsonb) returns void language plpgsql security definer set search_path='' as $$
<<request_data>>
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
   update league.entries set status=decision,bank_id=case when decision='Confirmed' then upper(request_data.note) end,
    note=case when decision<>'Confirmed' then request_data.note end where ref=e.ref;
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


create index tournament_winners on league.tournaments(winner);
create index match_winners on league.matches(winner);
create index reporting_players on league.reports(player);
