# Project plan

Approved architecture: https://claude.ai/artifact/AwESzBmDpdanXNoUEeX1iP (approved 2026-12-10).

## Milestones

| # | Milestone | Status |
| --- | --- | --- |
| 0 | Foundations: repo, docs, CI, design tokens, money helpers | Done |
| 1 | Design prototype: dashboard, inventory, record sale (needs Franklin's approval) | Done, approved by Franklin 2026-12-10 |
| 2 | Accounts and security: auth, workspaces, roles, RLS, plan entitlements, cross-tenant tests | Not started |
| 3 | Inventory and contacts: watches, photos, catalog, CSV import/export | Not started |
| 4 | Transactions: reservations and layaway, sales and trade-ins, payments, consignment, incoming, expenses | Not started |
| 5 | Dashboard and reports | Not started |
| 6 | Admin panel and hardening: audit log, E2E, accessibility, performance | Not started |
| 7 | Private beta launch (needs Franklin's approval to deploy) | Not started |
| 8 | Beta feedback, tune plan limits, then billing | Not started |

After 4: one-time import from a Circa OS backup JSON file.

## Decisions
- Free beta for dealers, run on free hosting tiers (Supabase Free, Vercel Hobby) with a weekly backup export. Move to paid tiers once dealers depend on it or billing starts.
- PHP currency. Trade-ins and layaway are in the MVP. Dealer network (WTB board) is post-beta.

## Known issues
- The prototype uses sample data in `src/lib/sample-data.ts` and placeholder dial drawings instead of photos. Both go away in Milestone 3.
- Inventory table is a plain table for now; TanStack Table is added in Milestone 3 with real sorting, column choice and pagination.
- No shared preview link yet: a private Vercel preview needs Franklin's go-ahead. Review uses screenshots and a walkthrough video.
- No Supabase project yet. Franklin creates a free one at Milestone 2.
