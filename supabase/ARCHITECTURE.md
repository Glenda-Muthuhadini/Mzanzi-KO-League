# Proposed backend architecture — not deployed

This is a Phase 2 design brief, not an executable schema. No migrations, buckets, functions, or cloud projects have been created. Review this plan and obtain confirmation before provisioning resources or applying migrations. Load the Supabase Postgres best practices skill before authoring SQL.

## Proposed records and access boundaries

Enable RLS on every exposed table before granting Data API access. Default deny. Explicitly grant only required operations. Ownership fields, statuses, amounts, winner selection, and approval fields must not be writable through broad player update policies.

| Table | Proposed data | Player access | Administration |
| --- | --- | --- | --- |
| profiles | Auth user reference, display name, timestamps | Read/update own safe profile fields; publish separate safe display names only if required | Moderation through authorised backend |
| user_roles | Auth user reference, trusted role | No role writes; own role read only if needed | Trusted server provisioning only; prevent self-escalation |
| tournaments | Title, status, schedule, capacity, fee, prize, published flag | Read published records | Validated create/edit through backend |
| tournament_entries | Tournament, player, entry status | Read own; request entry through controlled operation | Review via backend; approved status is server-owned |
| payments | Entry, owner, private proof path, claimed amount, review state, reviewer | Read own; upload proof via controlled submission | Verification through transactional operation |
| matches | Tournament, round, two participants, score, status, next fixture | Read published safe fixtures | Publish/manage fixtures; outcomes via backend |
| match_reports | Match, submitting participant, score in canonical home/away order, evidence path | Submit/read own; prevent opponent-report disclosure before own submission; immutable after submission | Evidence access for dispute review |
| disputes | Match, report references, status, resolution, reviewer | Read own related dispute; no resolution writes | Resolve with audit trail; participant cannot resolve own match |
| payouts | Tournament, winner, amount, private reference, paid timestamp, recorder | Winner reads own payout | Record manual payouts through backend |
| notifications | Recipient, safe payload, read timestamp | Read own; update only own read timestamp | Trusted insertion only |

Use foreign keys, explicit statuses, timestamp auditing, amounts in integer cents, and appropriate unique constraints. Expected constraints include one entry per player/tournament, one report per participant/match, one final payout per tournament/winner, and unique bank transaction references scoped appropriately. Separate sensitive bank/payout information from any public winners projection. Public projections must use safe columns and preserve RLS (security-invoker views where appropriate).

## Approval and capacity

`verify-payment` must authenticate the caller, load an authoritative admin role, reject a reviewer who owns the entry, and verify the actual bank transaction manually. In one database transaction, lock the tournament/entry, verify pending state, check the approved-entry count against capacity, and atomically approve payment and entry. Use an idempotency key/unique transaction reference so retries cannot duplicate approval. Concurrent approvals for the last place must serialize; a frontend counter cannot enforce capacity. If capacity is full, no approval is committed. Define rejection/refund/waitlist handling before launch.

## Reports and progression

`confirm-match` authenticates and validates participants from stored fixtures, not caller-supplied IDs. Store immutable independent reports and private evidence. Compare scores in a canonical orientation. Matching reports may produce one idempotent confirmed result; conflicts create one dispute and block advancement. Admin dispute resolution must reject either participant as reviewer. Tournament progression is a later, transactional operation triggered only by approved outcomes.

Twenty participants are not a power of two. Specify and review seeding/byes and the exact knockout structure before implementing bracket generation.

`finalize-tournament` requires a trusted administrator, confirmed final outcome, no unresolved disputes, and idempotent completion/history creation. Payout recording is separate, manual, auditable, and unique; finalizing must never claim that money has been transferred.

## Private storage

Plan `payment-proofs` and `match-screenshots` as PRIVATE buckets, with explicit MIME/size limits, non-guessable file names, and paths scoped by authenticated owner plus entry/match reference. Validate membership/ownership in storage policies, not just the first path segment. Authorise administrators from trusted roles. No public URLs; provide short-lived signed URLs only after access checks. Do not permit arbitrary overwrite, cross-user reads, or changing evidence after review. Define retention and deletion policies before collecting real documents.

## Roles and Edge Functions

The UI currently uses server-controlled `app_metadata.role` as an admin navigation hint. It never uses editable user metadata for authorization. Future database policies/functions must load `user_roles` as the authority and handle revoked/stale token claims. A stale frontend claim must never grant backend access.

Every backend operation must verify the bearer token, authorise the current user, validate input, constrain CORS to approved origins, and enforce transaction invariants. Service-role/secret credentials belong only in server secrets. Avoid unnecessary privileged functions; if privileged SQL is required, restrict invocation and schema exposure and review its search path and caller checks. Route guards alone do not provide security.

## Required backend verification before activation

Test anonymous access, cross-user reads/writes, self-promotion attempts, role revocation, private evidence access, nonparticipant reports, swapped score orientation, dispute self-review, duplicate requests, and parallel last-place payment approvals. Run database security advisors and review API grants plus all table/storage policies before enabling live data. No authentication-backed or database integration checks are claimed by Phase 1.
