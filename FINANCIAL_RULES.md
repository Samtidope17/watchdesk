# Financial rules

All figures are computed from saved records in whole centavos (`src/lib/money.ts`). A sale is revenue only on its completion date, in the workspace time zone.

| Figure | Formula |
| --- | --- |
| Cost basis (watch) | Purchase price + capitalised costs (service, polish, inbound shipping) |
| Total sales (GMV) | Sum of sale prices of completed sales, owned and consigned |
| Revenue | Owned: sale price. Consigned: sale price − consignor payout (commission only) |
| COGS | Sum of snapshot cost basis of owned watches sold |
| Gross profit | Revenue − COGS |
| Sale costs | Outbound shipping, platform and payment fees, stored as expenses linked to the sale |
| Profit per sale | Revenue for the sale − cost basis − its sale costs |
| Operating expenses | All expenses in the period, including sale costs |
| Net profit | Gross profit − operating expenses |
| Inventory units / cost / listed value | Owned watches with status available or reserved: count / sum of cost basis / sum of asking price |
| Incoming inventory | Owned watches with status incoming: count and committed cost |
| Consignment stock | Consigned, not sold or returned: count and asking value (never in inventory cost) |
| Consignment liabilities | Payouts owed for sold consigned watches, not yet paid |
| Customer deposits held | Payments received on active reservations |
| Outstanding customer balances | Active reservations: agreed price − payments received |

## Rules
1. A reservation is not a sale. Deposits are a liability until the sale completes.
2. A sale completes only when fully paid (sell on credit is a future feature). A trade-in is a payment toward the sale; the incoming watch's cost basis equals its trade-in credit.
3. Expired or cancelled reservations return the watch to available; the deposit is refunded (payment out) or forfeited (other income on that date).
4. One watch, one non-voided sale, enforced by the database.
5. Voiding keeps the sale, marks it voided, reverses its payments, returns the watch to available.
6. Commission in basis points, rounded half up to the centavo once at completion (`applyBasisPoints`), then stored.
7. Periods use the workspace time zone.
8. One currency per workspace.

## Worked example
Owned watch bought for ₱20,000, polished for ₱1,500 → cost basis ₱21,500. Sold for ₱30,000, courier ₱350 (sale cost).
Revenue ₱30,000 · COGS ₱21,500 · Gross profit ₱8,500 · Profit per sale ₱8,150.

Consigned watch, payout ₱40,000, sold for ₱46,000 → GMV ₱46,000 · Revenue ₱6,000 · liability ₱40,000 until paid out.

## Tests required (Milestone 4)
Reserved not counted as sold · consigned not in inventory cost · deposit not revenue · sale cost counted once · double sale rejected · voided sale excluded · commission rounding · sale at 11:30 PM Manila time lands on the right day · trade-in cost basis.
