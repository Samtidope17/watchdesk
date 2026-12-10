# Security checklist

Tick per release. Nothing ships to dealers until every item is true and tested.

## Tenant isolation
- [x] RLS enabled on every table (CI check)
- [x] Every policy uses `is_member` / `has_role`; no `using (true)`
- [x] Cross-tenant tests: dealer B cannot read, update, delete or upload into dealer A (supabase/tests, real local Supabase in CI; Playwright E2E still to add)
- [x] Storage policies check workspace from the path; photos served by short-lived signed URLs

## Server
- [ ] Every server action checks session, workspace, role and entitlements (session, workspace, role done; entitlements when plans exist)
- [ ] Inputs validated with Zod on the server (beta: hand-written checks in server actions plus database constraints)
- [x] Service-role key only in server env and `src/server/` (CI check)

## Auth
- [ ] Email verification required; password reset works; leaked-password protection on; sign-in rate limited (verification, reset and Supabase rate limits done; leaked-password protection needs Supabase Pro)
- [ ] 2FA available before public launch

## Data
- [x] Money in centavos, financial tests pass
- [ ] Audit log insert-only; covers sales, voids, deletes, exports, cost and price edits, admin access
- [x] Serial numbers hidden from staff/viewer (separate table, owner/admin RLS); exports later
- [ ] Backups: weekly export during free beta; daily managed backups once on paid tier; restore tested
- [ ] Platform admins cannot see business data without a dealer-approved, expiring grant
