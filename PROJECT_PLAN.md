# Project plan

Approved architecture: https://claude.ai/artifact/AwESzBmDpdanXNoUEeX1iP (approved 2026-12-10).

## Milestones

| # | Milestone | Status |
| --- | --- | --- |
| 0 | Foundations: repo, docs, CI, design tokens, money helpers | Done |
| 1 | Design prototype: dashboard, inventory, record sale (needs Franklin's approval) | Done, approved by Franklin 2026-12-10 |
| 2 | Accounts and security: auth, workspaces, roles, RLS, plan entitlements, cross-tenant tests | First beta slice done (see below) |
| 3 | Inventory and contacts: watches, photos, catalog, CSV import/export | First beta slice done (see below) |
| 4 | Transactions: reservations and layaway, sales and trade-ins, payments, consignment, incoming, expenses | Not started |
| 5 | Dashboard and reports | Not started |
| 6 | Admin panel and hardening: audit log, E2E, accessibility, performance | Not started |
| 7 | Private beta launch (needs Franklin's approval to deploy) | Not started |
| 8 | Beta feedback, tune plan limits, then billing | Not started |

After 4: one-time import from a Circa OS backup JSON file.

### First beta (approved approach, 2026-12-10)
A smaller beta first so Franklin and 1–2 dealers can start: login, shops, inventory and sales.
- Done: sign-up with email confirmation, password reset, one shop per account, RLS on every table, watches (owned and consigned) with photos and serial numbers, record sale (with trade-in), void sale, archive, dashboard and sales list from real data, cross-tenant tests in CI.
- Left for later milestones: invitations and team roles UI, plan entitlements, contacts, CSV import/export, reservations and deposits, expenses (so net profit = profit after each sale's own costs for now), audit log, 2FA, weekly backup export.

## Decisions
- Free beta for dealers, run on free hosting tiers (Supabase Free, Vercel Hobby) with a weekly backup export. Move to paid tiers once dealers depend on it or billing starts.
- PHP currency. Trade-ins and layaway are in the MVP. Dealer network (WTB board) is post-beta.

## Known issues
- The prototype uses sample data in `src/lib/sample-data.ts` and placeholder dial drawings instead of photos. Both go away in Milestone 3.
- Inventory table is a plain table for now; TanStack Table is added in Milestone 3 with real sorting, column choice and pagination.
- No shared preview link yet: a private Vercel preview needs Franklin's go-ahead. Review uses screenshots and a walkthrough video.
- No hosted Supabase project or Vercel deploy yet: Franklin creates the free accounts (docs/SETUP.md); deploying needs his go.
- Supabase's built-in email sender allows only a few emails per hour: fine for 2–3 dealers, add custom SMTP before more.
