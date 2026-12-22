# Migrations

The numbered migrations were applied in order to the hosted league project. Compare the linked project's migration history with these versions before applying new changes. The private league schema uses RLS with no direct client table access. Clients call the public snapshot, action and settings functions. Storage policies separately control receipt uploads and downloads.

Admin invitations are operational data. A database owner can reserve a lowercase email in league.admin_invitations before registration. For an existing confirmed account, inspect the verified auth user ID before granting it in league.admins. Never expose these tables to client writes.

Run ../workflow.test.sql only in an isolated, empty test project with these migrations. It checks the API, email verification trigger, payment policies and bracket in a transaction that ends with rollback.