# Database schema

Status: design only. Tables are created by migrations from Milestone 2 on; this file is updated with each migration.

## Conventions
- Every business table: `id uuid`, `workspace_id uuid not null`, `created_at`, `updated_at`, `created_by`, `deleted_at` (soft delete).
- Money: `bigint` centavos, column names end in `_cents`. Percentages: `integer` basis points (`_bps`).
- RLS enabled on every table. Read: `is_member(workspace_id)`. Write: role checked with `has_role(workspace_id, role)`.
- State changes that touch several tables (complete sale, convert reservation, void) are Postgres functions that lock the watch row and write the audit log in the same transaction.

## Tables

| Group | Table | Key rules |
| --- | --- | --- |
| Tenancy | `profiles` | One per auth user |
| Tenancy | `workspaces` | Currency (default PHP), time zone (default Asia/Manila), plan, status |
| Tenancy | `workspace_members` | Role: owner, admin, staff, viewer |
| Tenancy | `workspace_invitations` | Expire after 7 days |
| Plans | `plans`, `plan_entitlements`, `workspace_entitlement_overrides` | Feature flags and numeric limits as data |
| Business | `contacts` | `is_customer`, `is_supplier`, `is_consignor` |
| Business | `watches` | `ownership` (owned, consigned) separate from `status` (incoming, available, reserved, sold, returned, archived); inclusions (inner box, outer box, papers, manual, tags, links included/missing); serial visible to owner/admin only |
| Business | `watch_photos` | Private bucket, path `workspace_id/watch_id/...` |
| Business | `watch_costs` | Purchase plus capitalised costs; sum = cost basis |
| Business | `incoming_shipments` | Expected/actual arrival, carrier, tracking, supplier payment status |
| Business | `reservations` | Partial unique index: one active per watch; optional layaway plan (down payment, count, frequency, first due date) |
| Business | `sales` | Partial unique index: one non-voided per watch; snapshot `cost_basis_cents`, `consignor_payout_cents`; order number unique per workspace |
| Business | `payments` | Direction in/out; method includes `trade_in`; linked to reservation, sale, purchase or consignment |
| Business | `consignments` | Payout fixed or bps, commission, dates, status; one active per watch |
| Business | `expense_categories`, `expenses` | Optional link to sale or watch; receipt in private bucket |
| Platform | `platform_admins`, `audit_logs` (insert-only), `support_access_grants` (time-limited, dealer-approved) | Admins see no business data without a grant |
