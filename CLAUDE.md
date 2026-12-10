@AGENTS.md

# WATCHDESK working rules

Product owner: Franklin (watch dealer, designer, not a developer). Recommend and explain simply; don't ask him to pick technology.

## Hard rules
- Never touch Circa OS (Franklin's production app, a Claude artifact) or its data. It is a source of requirements only, not code.
- No public deploys, no paid services, no destructive database changes (drop, truncate, bulk delete, destructive migration) without Franklin's explicit approval.
- Money is whole centavos in integers (`src/lib/money.ts`, `bigint` in Postgres). Never floats. Formulas live in FINANCIAL_RULES.md and each one has tests.
- Every business table has `workspace_id` and RLS enabled. Server actions re-check session, role and plan. The service-role key is only imported under `src/server/`.
- Tests, lint, type check and build must pass before merging.

## Workflow
- Small phases; one milestone per branch and pull request. Update PROJECT_PLAN.md and CHANGELOG.md at the end of each.
- Inspect before editing; focused changes; don't rewrite working files.
- New package = a written reason in the PR and a line in THIRD_PARTY_LICENSES.md. Prefer MIT/ISC/Apache-2.0.
- Defaults: currency PHP, time zone Asia/Manila.
