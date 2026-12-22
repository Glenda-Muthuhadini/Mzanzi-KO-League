alter table league.settings add column terms text;
update league.settings set terms = 'Smart Assist must be turned off.
The hosts will create the tournament room for you.
Your squad strength must be at least 3,150.
Once you join, check tournament notifications regularly for updates.';
alter table league.settings alter column terms set not null,
 add constraint valid_terms check (terms ~ '[^[:space:]]' and length(terms)<=4000);

alter table league.entries add column accepted_at timestamptz,
 add column accepted_terms text, add column accepted_rules text;

create or replace function league.save_settings(content jsonb) returns void language plpgsql security definer set search_path='' as $$
declare section text; item jsonb;
begin
 if not league.is_admin() then raise exception 'Administrator required';end if;
 foreach section in array array['rules','faq'] loop
 if coalesce(jsonb_array_length(content->section),0) not between 1 and 30 then raise exception 'Include 1 to 30 items per section';end if;
 for item in select value from jsonb_array_elements(content->section) loop
 if jsonb_array_length(item)<>2 or jsonb_typeof(item->0)<>'string' or jsonb_typeof(item->1)<>'string'
 or length(trim(item->>0)) not between 1 and 120 or length(trim(item->>1)) not between 1 and 3000 then
 raise exception 'Provide a title and body for each item';end if;
 end loop;
 end loop;
 if jsonb_typeof(content->'terms') is distinct from 'string' then
   raise exception 'Tournament terms are required';
 end if;
 update league.settings set terms=content->>'terms',rules=content->'rules',faq=content->'faq',phone=nullif(content->>'phone','');
 insert into league.audit(actor,action,detail) values(auth.uid(),'Published league information',content);
end $$;

-- Keep the existing transaction and capacity checks behind a single consent gate.
alter function league.act(text,jsonb) rename to process_action;
revoke all on function league.process_action(text,jsonb) from public,anon,authenticated;

create function league.act(op text, args jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare
  terms_text text;
  match_rules text;
  tid uuid;
begin
  if op='enter' then
    tid := (args->>'id')::uuid;
    select rules into strict match_rules from league.tournaments where id=tid for update;
    select terms into strict terms_text from league.settings where singleton for share;
    if args->'accepted' is distinct from 'true'::jsonb
      or args->>'terms' is distinct from terms_text
      or args->>'rules' is distinct from match_rules then
      raise exception 'Review and accept the current tournament terms and match rules before entering.';
    end if;
  end if;

  perform league.process_action(op,args);
  if op='enter' then
    update league.entries set accepted_at=clock_timestamp(),
      accepted_terms=terms_text, accepted_rules=match_rules
    where tournament=tid and player=(select id from league.players where user_id=auth.uid());
    if not found then raise exception 'Unable to record agreement'; end if;
  end if;
end $$;
revoke all on function league.act(text,jsonb) from public,anon;
grant execute on function league.act(text,jsonb) to authenticated;
