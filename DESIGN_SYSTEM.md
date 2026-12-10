# Design system

Quiet black and white; champagne gold only for the one thing that matters on a screen. Tokens live in `src/app/globals.css` and use shadcn/ui names.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| background | #FAFAF9 | #0B0B0C | Page |
| card | #FFFFFF | #141416 | Cards, tables, sheets |
| border | #E7E5E4 | #27272A | 1px hairlines |
| foreground / muted-foreground | #0C0A09 / #57534E | #FAFAF9 / #A8A29E | Text |
| gold (accent, ring) | #A8894F | #C9AE7C | Primary emphasis, focus ring, key KPI. Not small body text |
| chart-1 / chart-2 | #D6D3D1 / #A8894F | #3F3F46 / #C9AE7C | Chart series: sales (quiet) and profit (gold) |
| status-* | green, amber, stone, blue, grey | lighter variants | Available, reserved, sold, incoming, archived |

- Type: Inter for UI with tabular figures; Instrument Serif for page titles and the wordmark only.
- Radius 8px controls, 12px cards. 4px spacing grid. One soft shadow for popovers and dialogs; borders elsewhere.
- Motion: 150ms fades and slides only; respects reduced motion.
- Layout: desktop sidebar; mobile bottom bar (Home, Inventory, Add, Sales, More); command palette on Cmd/Ctrl+K.
- Every list has an empty state with a first action; skeletons match final layout; destructive actions confirm and name the item; errors sit next to the field and say what to do.
- Avoid: gradients, glassmorphism, oversized cards, decorative charts.
- WATCHDESK must look and work differently from Circa OS.
- Contrast: all text pairs meet WCAG AA (checked 2026-12-10). Gold on white is 3.3:1, so gold text is only used at 20px semibold or larger.
