# WATCHDESK

Inventory and business management for independent watch dealers: inventory, reservations and layaway, sales and trade-ins, consignment, expenses, contacts and reports. Multi-tenant SaaS, launching as a free private beta for 5 to 10 dealers.

Status: **Milestone 0 (foundations)**. Not production-ready.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui (Radix) · Supabase (Postgres, Auth, Storage, RLS) · Vercel · Vitest.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in once the Supabase project exists (Milestone 2)
npm run dev                  # http://localhost:3000
```

Checks (also run in CI on every push and pull request):

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

## Docs

| File | What it holds |
| --- | --- |
| [PROJECT_PLAN.md](PROJECT_PLAN.md) | Milestones, done and remaining work, known issues |
| [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) | Tables, constraints, RLS rules |
| [FINANCIAL_RULES.md](FINANCIAL_RULES.md) | Every money formula, with worked examples |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Tokens, type, layout, UX rules |
| [SECURITY_CHECKLIST.md](SECURITY_CHECKLIST.md) | What must be true before each release |
| [CHANGELOG.md](CHANGELOG.md) | What changed, per milestone |
| [CLAUDE.md](CLAUDE.md) | Working rules for AI-assisted development |

Full approved architecture plan: https://claude.ai/artifact/AwESzBmDpdanXNoUEeX1iP
