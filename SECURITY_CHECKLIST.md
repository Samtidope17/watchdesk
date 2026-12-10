# Security checklist

Tick per release. Nothing ships to dealers until every item is true and tested.

## Tenant isolation
- [ ] RLS enabled on every table (CI check)
- [ ] Every policy uses `is_member` / `has_role`; no `using (true)`
- [ ] Cross-tenant tests: dealer B cannot read, update, delete or upload into dealer A (pgTAP + Playwright)
- [ ] Storage policies check workspace from the path; photos served by short-lived signed URLs

## Server
- [ ] Every server action checks session, workspace, role and entitlements
- [ ] Inputs validated with Zod on the server
- [ ] Service-role key only in server env and `src/server/` (CI check)

## Auth
- [ ] Email verification required; password reset works; leaked-password protection on; sign-in rate limited
- [ ] 2FA available before public launch

## Data
- [ ] Money in centavos, financial tests pass
- [ ] Audit log insert-only; covers sales, voids, deletes, exports, cost and price edits, admin access
- [ ] Serial numbers hidden from staff/viewer and from exports by default
- [ ] Backups: weekly export during free beta; daily managed backups once on paid tier; restore tested
- [ ] Platform admins cannot see business data without a dealer-approved, expiring grant
