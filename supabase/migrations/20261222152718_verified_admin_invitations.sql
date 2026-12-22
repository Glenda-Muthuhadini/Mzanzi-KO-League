-- One-time grants are provisioned by the database owner only.
create table league.admin_invitations(email text primary key check(email=lower(email)));
alter table league.admin_invitations enable row level security;
revoke all on league.admin_invitations from public,anon,authenticated;
create function league.claim_invitation() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.email_confirmed_at is not null and new.deleted_at is null and new.email is not null then
  delete from league.admin_invitations where email=lower(new.email);
  if found then
   insert into league.admins(user_id) values(new.id) on conflict do nothing;
   insert into league.audit(actor,action) values(new.id,'Accepted administrator invitation');
  end if;
 end if;
 return new;
end $$;
revoke all on function league.claim_invitation() from public,anon,authenticated;
create trigger claim_league_invitation after insert or update of email_confirmed_at,email on auth.users
for each row execute function league.claim_invitation();
create or replace function league.snapshot() returns jsonb language plpgsql stable security definer set search_path='' as $$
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
 from (select * from league.audit order by seq desc limit 100) a left join league.tournaments t on a.target=t.id) else '[]'::jsonb end,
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

