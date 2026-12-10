# Changelog

## Milestone 1: design prototype (2026-12-10, approved by Franklin)
- Clickable prototype with sample data: dashboard, inventory (grid, table, search, status filters, sort, bulk select and archive with undo), watch page, Record sale sheet with live profit and trade-in, sales list, designed empty states for later modules.
- App shell: desktop sidebar, mobile bottom bar with Add menu and More sheet, Ctrl/Cmd+K search, light and dark mode, toasts, skeleton loading for inventory.
- shadcn/ui components (button, input, label, badge, sheet, dialog, alert dialog, command, dropdown menu, tabs, skeleton, chart, sonner) restyled with WATCHDESK tokens.
- Dashboard figures and sale profit follow FINANCIAL_RULES.md, with tests.
- Phone-first pass (Franklin, 2026-12-10): "Needs attention" first on the phone dashboard, compact stock strip, list view by default with 6+ watches per screen, Record sale fixed at the bottom of the watch page, + opens a panel of big buttons, 44px+ tap targets, bulk bar above the bottom nav.

## Milestone 0 (2026-12-10)
- Next.js 16 app with TypeScript, Tailwind CSS 4, Inter and Instrument Serif fonts.
- WATCHDESK design tokens for light and dark mode.
- Money helpers in whole centavos (parse, format, sum, basis-point commission) with tests.
- CI: lint, type check, tests, build, and a service-role-key leak check.
- Project docs.
