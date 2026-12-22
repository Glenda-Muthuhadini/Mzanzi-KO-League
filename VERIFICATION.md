# Supabase verification

- Run `node --test league.test.js` for account mapping, empty state, SAST rollover and availability.
- Run `npm.cmd run build` to compile the site.
- On a clean test project, apply migrations in order and run `supabase/workflow.test.sql` as database owner. Its transaction uses temporary Auth records and Storage metadata. It verifies private access with the authenticated database role and rolls back. It does not send mail or upload files.
- The hosted project passed the matching-report and disputed-report workflows in rollback tests. Anonymous RPC access was checked with the publishable key. The Edge browser checks cover public routes, account forms, password mismatch validation and redirects for anonymous sessions.
- Verify real email delivery, confirmation links, password recovery and receipt transfers using authorized test accounts before accepting live registrations. Test concurrent last-slot approvals and deployment redirects separately.
