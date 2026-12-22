# Mzanzi KO League

React and Vite frontend backed by Supabase Auth, Postgres and private Storage. The app reads league data on sign-in, navigation, focus, writes and every 30 seconds while visible. Empty tournaments and winner lists stay empty until real events are published.

## Run locally

Use Node 22.12 or newer. Install with `npm.cmd install`. Copy .env.example to .env.local only if no local configuration exists. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to the project's public client values. Never add a secret or service-role key to Vite. Run `npm.cmd run dev` and open http://localhost:3000.

## Accounts and operations

Use /register, /confirm-email, /login, /forgot-password and /reset-password. Administrators land on /admin and can save private details at /admin/profile. Administrators can edit league rules on /admin/rules and manage FAQs and a public WhatsApp number on /admin/support. Create competitions at /admin/tournaments. Specify SAST times and include rules, eligibility and any payment terms. Free entries confirm immediately. Paid entries require instructions, a private receipt and an independent bank check. Registration closes automatically for players at cutoff. Use Close entries before publishing the bracket.

The league schema and API are defined by supabase/migrations. Administrator membership is checked in the database. Never provision a role from editable user metadata. The original architecture notes and function stubs are planning documents. The implemented workflow uses Postgres functions. See VERIFICATION.md for test coverage and limits.

## Deployment

Build with `npm.cmd run build`, serve dist with an SPA fallback and configure the same public variables on the build host. Set the Supabase Auth site URL to the deployed origin and allow /dashboard and /reset-password on the relevant origins. Configure custom SMTP for public registration. Review mail delivery, privacy and retention, manual payments, and tournament terms before launch.

The original product specification below describes intended requirements, including future work.

## Project scope and functional requirements

Mzanzi KO League
Slogan: Enter. Compete. Conquer.
Project Scope & Functional Requirements (README)
Prepared from Thabiso’s proposal for Thabiso, Tsumbo & Ndamu
Version: 1.1 — branding update / planning draft
Market: South Africa  
Important: This is a proposed product specification, not a legal determination or a live system. Confirm legal and publisher requirements before collecting entry fees.

### 1. Project overview

Mzanzi KO League is a South Africa-focused website for organising paid-entry eFootball skill tournaments. Players create accounts, enter tournaments, manually pay the entry fee, upload proof, play assigned matches, submit results, and view brackets and winners. Admins verify payments, manage brackets, resolve disputes, and record payouts. The website does not process payments itself.
### 2. Goals and success criteria

- Run a reliable 20-player pilot with clear rules and no double-booked slots.

- Make every paid entry traceable to a verified bank transaction.

- Confirm match results only when both opponents report the same score.

- Show players their entry status, fixtures, progress, and published winners.

- Maintain a simple, mobile-first admin workflow.
### 3. Roles and permissions

- Visitor: browse upcoming tournaments, rules, and past winners.

- Player: register/login; manage profile; enter tournament; upload payment proof; view entry status and fixtures; submit score; raise dispute.

- Admin: review payments against bank records; approve/reject entries; create tournaments and fixtures; investigate disputes; publish results; record winner payouts.

- Team responsibilities: Thabiso — tournament operations; Tsumbo — website and finance; Ndamu — marketing and support. Admin access can be assigned by responsibility.
### 4. Player journey

- Open tournament page and review date, entry fee, prize, format, rules, deadline, and remaining places.

- Create account or log in; provide display name, eFootball username/platform, and WhatsApp contact.

- Request entry and receive payment instructions plus a unique reference.

- Pay R20 outside the website and upload bank-generated proof (image or PDF), reference, and payment date.

- See Pending Verification until an admin confirms the transaction in the bank account.

- After approval, see Confirmed; receive fixtures when bracket is published.

- Play scheduled match and submit own score; opponent submits independently.

- If reports match, result is confirmed and bracket advances; otherwise it is held for review.

- Final winner is published; admin records the payout and marks Paid after confirming transfer.
### 5. Manual payment verification

- No payment gateway, card collection, or automatic bank verification in version 1.

- Display administrator-configured bank details and unique entry reference; do not hardcode bank credentials in public source.

- Store proof securely; limit file types to JPG, PNG, PDF and enforce size limits and malware checks where available.

- Admin queue shows player, tournament, amount, reference, upload preview, and status.

- Admin checks actual bank statement/app for amount, reference, date, recipient and duplicate use; a screenshot alone is never proof that funds arrived.

- Actions: Approve, Reject with reason, or Request Resubmission. Log who acted and when.

- Reserve a place only according to published policy; a pending payment must not silently count as confirmed.

- Handle late/unmatched transfers, overpayments, refunds, and duplicate payments through an admin process.
### 6. Tournament and bracket management

- Admin creates tournament with title, start time, entry fee, capacity, prize, game/platform, match rules, deadlines, and status.

- Suggested states: Draft → Open → Registration Closed → In Progress → Completed/Cancelled.

- Default pilot capacity: 20 confirmed players. Use a clearly defined bracket format (for example, play-in matches leading to a 16-player single-elimination bracket); admin must publish format before entries open.

- Fixtures list players, round, deadline, result status, and next-round progression.

- Bracket is generated only after entries close and verified players are finalised; admin can correct it with an audit trail.

- Show match deadlines, no-show rules, disconnect/replay rules, and timezone (South Africa Standard Time).
### 7. Two-player match result confirmation

- Each player independently reports their own score (and may attach a screenshot).

- System compares the reports from the same fixture: e.g., Player A reports A 3–1 B; Player B reports B 1–3 A. These agree after accounting for perspective.

- Only matching reports auto-confirm the result and advance the winner.

- If only one player reports, status stays Awaiting Opponent until deadline; do not automatically confirm.

- If reports conflict, mark Disputed; freeze progression; notify admin and both players.

- Admin reviews screenshots, optional recordings, player statements, and agreed rules; records decision and reason.

- Prevent repeat submissions from silently overwriting confirmed results; log changes and decisions.
### 8. Website pages

- Home: brand introduction, next tournament, entry fee, prize, countdown/status, Join button.

- Tournaments: upcoming, open, in-progress and completed tournaments; details and capacity.

- Register / Login / Profile: account, eFootball ID, contact details, entries.

- Tournament Entry / Payment: bank instructions, reference, proof upload, payment status.

- My Matches: fixtures, deadlines, score submission, opponent-report status, dispute request.

- Brackets & Results: rounds, live published progress, final standings.

- Past Winners: winner display name, tournament, prize and payout status (only with appropriate consent).

- Rules / FAQ: eligibility, game settings, conduct, disputes, no-shows, refunds, payout terms.

- Contact / Support: WhatsApp help link and support instructions.

- Admin Dashboard: overview, payment queue, tournaments, fixtures, disputes, winners/payouts, audit history.
### 9. Admin dashboard design requirements

- Simple, mobile-friendly layout with compact cards/rows and clear status badges.

- Payment verification list prioritises Pending items; each row shows player, R20 amount, reference, proof attachment, and Approve / Reject actions.

- Provide filters for tournament, status and date; show confirmation before sensitive actions.

- Use a restrained visual hierarchy and accessible contrast. Official palette: Deep Graphite #1F2329 for backgrounds and dashboard surfaces; Lime Compute #B6FF2E for primary buttons, highlights and active states. Preserve the clean, simple payment-verification UI.

- Separate finance actions from tournament result decisions where permissions require it.
### 10. Key data records

- User: ID, display name, contact, eFootball username/platform, role, created date.

- Tournament: ID, rules, entry fee, prize, capacity, schedule, status.

- Entry: player, tournament, unique payment reference, entry status and timestamps.

- Payment proof: entry, secure file location, uploaded date, admin decision and bank-check notes.

- Match: tournament, round, two players, deadline, status, confirmed score, winner.

- Result report: reporting player, scores, attachment, submitted time.

- Dispute: match, evidence, status, admin decision, rationale and timestamps.

- Payout: tournament, winner, amount, payment method, transaction reference, status, paid date.

- Audit log: actor, action, affected record, before/after values, timestamp.
### 11. Status definitions

- Entry: Awaiting Payment → Pending Verification → Confirmed or Rejected; optional Cancelled/Refunded.

- Match: Scheduled → Awaiting Reports → Confirmed or Disputed → Resolved.

- Payout: Not Due → Pending → Paid or Failed.

- Show plain-language explanations of each status to players.
### 12. Security, trust and compliance

- Use HTTPS, secure password handling, server-side role checks, and protected file storage.

- Never expose uploaded payment proofs, bank records, phone numbers, or admin notes publicly.

- Limit collection and retention of personal data; publish a privacy notice and implement deletion/retention procedures consistent with South African POPIA obligations.

- Set age/eligibility rules and verify applicable South African laws governing paid-entry skill competitions, prize promotions and gambling before accepting money.

- Review eFootball/KONAMI tournament, branding and commercial-use rules; do not imply official affiliation.

- Publish transparent cancellation, refund, disputes, payout and no-show terms before payment.

- Use audit logs and backup/restore procedures; never rely solely on screenshots to verify payments.
### 13. Business model and example

- 20 players × R20 = R400 collected; R300 advertised winner prize; R100 organiser balance before costs.

- Four full 20-player tournaments weekly = R400 organiser balance before expenses, refunds, bank charges, hosting and taxes.

- A 40-player example would collect R800, pay R600 and leave R200 before costs; format and capacity must be adjusted first.

- Do not call the organiser balance net profit until expenses have been deducted.

- Payout goal: within 24 hours after final result is verified, subject to published terms and banking availability.
### 14. MVP launch scope

- Phase 0 — WhatsApp pilot: run one 20-player event manually; document problems and validate rules and payouts.

- Phase 1 — Website MVP: public tournament pages, accounts, manual entry/payment proof, admin verification, capacity management, fixtures/bracket, dual score reporting, dispute queue, winner history, WhatsApp support, basic finance/payout ledger.

- Phase 2 — Later enhancements: notifications, automated bracket seeding, analytics, leaderboards, referrals, richer admin permissions and optional future payment integrations. None are required for MVP.
### 15. Acceptance criteria

- A player cannot enter a bracket unless their payment has been approved by an authorised admin.

- An admin cannot approve a payment without recording verification against the bank transaction.

- A single report cannot automatically decide a match.

- Two equivalent opposing reports confirm the same winner; conflicting reports block progression.

- Admin actions and dispute decisions are timestamped and traceable.

- A tournament cannot exceed its confirmed capacity.

- Public pages work well on mobile and do not reveal private payment evidence.

- Winner payout can be recorded with amount, date, status and transaction reference.
### 16. Open decisions before development

- Website name confirmed: Mzanzi KO League (retain this exact spelling). Slogan confirmed: Enter. Compete. Conquer. Brand palette confirmed: #1F2329 and #B6FF2E. Confirm final logo asset, domain and favicon.

- Bank/payment destination, accepted payment methods and how long manual verification may take.

- Precise game settings, platform compatibility, match lengths, bracket format and tie rules.

- Registration cutoff, no-show deadline, refunds, cancellation and dispute appeal rules.

- Eligibility and legal review outcome; minimum age and geographic restrictions.

- Hosting/database choice, expected budget, and which admins have finance permissions.
