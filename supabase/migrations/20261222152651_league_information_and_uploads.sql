create table league.settings(
 singleton boolean primary key default true check(singleton),
 rules jsonb not null, faq jsonb not null, phone text check(phone ~ '^[1-9][0-9]{7,14}$')
);
alter table league.settings enable row level security;
revoke all on league.settings from public,anon,authenticated;
insert into league.settings(rules,faq) values (
 '[["Entry and eligibility","Create an account before requesting entry. Check the tournament page for entry fees, platforms, capacity, prizes and eligibility."],["Payments and confirmation","Payments will be manually checked against the actual bank account by an administrator. Uploading proof does not confirm a place. Only approved entries count toward tournament capacity."],["Fair play","Respect opponents. Cheating, impersonation, harassment, and manipulated evidence are prohibited. Tournament-specific connection, disconnect, tie-break, and scheduling rules must be published before competition."],["Results and disputes","Both opponents will report independently. Results must agree before automatic confirmation. Conflicts go to administrator review; players cannot approve their own disputed results."],["Byes and deadlines","Draws use the order of verified players in the entry queue. Each round has a 24-hour window from the scheduled start of that round. All times use SAST."],["No-shows and connection issues","If an opponent is absent or the game disconnects, open your match report and raise a dispute. Describe the score and time of the interruption. A single report never awards a win automatically."],["Cancellations and refunds","Review the event-specific refund, cancellation and eligibility terms before joining a paid competition."],["Prizes","Winner payouts will be processed manually after the final result is verified. An administrator will record the payout."]]',
 '[["How can I join a tournament?","Complete your player profile, choose a tournament accepting entries and follow the instructions on its entry page."],["When is my entry confirmed?","Free entries are confirmed immediately. Paid entries require an administrator to verify the payment against the bank record."],["How do I dispute a result?","Open your match from the dashboard and choose Raise a dispute before the result is locked. Conflicting reports also go to review automatically."]]'
);
create function league.save_settings(content jsonb) returns void language plpgsql security definer set search_path='' as $$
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
 update league.settings set rules=content->'rules',faq=content->'faq',phone=nullif(content->>'phone','');
 insert into league.audit(actor,action,detail) values(auth.uid(),'Published league information',content);
end $$;
create function public.save_settings(content jsonb) returns void language sql security invoker set search_path='' as $$select league.save_settings(content)$$;
revoke all on function league.save_settings(jsonb),public.save_settings(jsonb) from public,anon,authenticated;
grant execute on function league.save_settings(jsonb),public.save_settings(jsonb) to authenticated;
create function league.information() returns jsonb stable language sql security definer set search_path='' as $$select to_jsonb(s)-'singleton' from league.settings s$$;
revoke all on function league.information() from public,anon,authenticated;
grant execute on function league.information() to anon,authenticated;
create or replace function public.league_snapshot() returns jsonb language sql stable security invoker set search_path='' as $$
 select league.snapshot()||jsonb_build_object('settings',league.information())
$$;
create function league.can_upload(path text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from league.entries e join league.players p on e.player=p.id join league.tournaments t on e.tournament=t.id
 where p.user_id=auth.uid() and e.ref=split_part(path,'/',2) and e.status in ('Awaiting payment','Resubmit') and t.status='Open' and t.cutoff>now())
$$;
revoke all on function league.can_upload(text) from public,anon,authenticated;
grant execute on function league.can_upload(text) to authenticated;
alter policy upload_own on storage.objects with check(
 bucket_id='payment-proofs' and (storage.foldername(name))[1]=(select auth.uid())::text
 and lower(storage.extension(name)) in ('jpg','jpeg','png','pdf') and league.can_upload(name)
);