# Supplier payment planner

**Status — paused.** Keep `SUPPLIER_PAYMENTS_ENABLED=false`. Owners can still record purchases and payments in the supplier ledger and use Daily Cash. Keep the existing bills, payment history and balance records for when planning resumes.

## What we built

The planner helps a shop owner answer **who to pay, how much, and when**. A promised customer payment can arrive late. A bank account can also contain personal money. The planner therefore starts with the amount the owner says belongs to the business and uses recorded cash movements. It needs no bank connection or sales forecast.

### Owner workflow when enabled

1. In **Supplier Payments**, enter the actual business balance once and choose how much to protect for other needs. Adjust the protected amount as needed. At day-end, confirm or correct the balance from **Daily Cash**.
2. On the supplier, record the credit limit, whether partial payments are allowed and how badly a supply interruption would affect the business.
3. In the **supplier ledger**, use **Add bill** to enter the invoice number, amount, invoice date, due date, cash discount and deadline, and partial-payment terms. Attach the bill if needed. Each bill is a credit in the existing ledger. Older unallocated dues appear as **Previous Balance**.
4. Review the suggested amount, date and reason. **Reserve money** earmarks cash inside EasyRakh. The owner still pays the supplier outside the app. Use **Record payment** once and allocate the amount to the bills or previous balance it settles.

## How a recommendation works

Available cash equals the business balance minus the protected amount and active reservations. A purchase on credit increases the supplier due. A credit sale adds cash only when the customer pays. Daily Cash Out includes business expenses and owner withdrawals. Entering a supplier payment there as well would count it twice.

The [rules](../lib/supplier-payments-rules.ts) prioritise business-stopping suppliers at their credit limit, overdue bills, bills due today, important suppliers, discounts expiring within three days, then other bills and previous balances. Urgent items are suggested for today, expiring discounts for their deadline and ordinary upcoming bills for their due date. Dates use India time. Both the supplier and the bill must allow a partial payment.

For example, a shop has ₹80,000, protects ₹20,000 and has already reserved ₹10,000 for another supplier. That leaves ₹50,000 available. If the next bill is ₹50,000 with a 2.5% full-payment discount ending tomorrow, the planner can suggest **₹48,750 by tomorrow**. Reserving that amount leaves ₹1,250 available. When the owner records the discounted payment, cash falls by ₹48,750 and the supplier due falls by ₹50,000. The ₹1,250 discount closes the bill.

## How to verify the pause

The [server switch](../lib/supplier-payment-settings.ts) reads the environment of the running deployment. Local development, Vercel Preview and Production can differ. After changing the value, restart the local server or deploy the target environment again. A Git merge alone does not change a Vercel setting.

On the new deployment, refresh a signed-in session and check the following.

- **Supplier Payments** disappears from navigation. Opening `/supplier-payments` directly shows an unavailable message and a link to supplier ledgers.
- `GET /api/business-cash` returns `{"enabled":false,"businessCash":null}`. `GET /api/supplier-payments` returns HTTP 404. A signed-out 401 does not establish the switch state.
- Ordinary ledger entries and Daily Cash still work. Existing tracked bills and allocated payments still count towards dues, but generic edits and deletes are blocked. The planner's saved cash balance stops following new activity. Treat it as stale.

## Before switching it back on

1. Follow the [database readiness checks](supplier-payments.md#database-readiness) and run `pnpm test:unit` and `pnpm test:supplier-integration`. Rehearse with disposable data first. The switch affects the whole deployment.
2. Set a **new, never-used** `SUPPLIER_PAYMENTS_EPOCH` for this activation and set `SUPPLIER_PAYMENTS_ENABLED=true`. Redeploy. Reusing the previous value can let an outdated balance appear current.
3. If a payment made during the pause settled a tracked bill, edit the **existing debit** in the supplier ledger and allocate it to that bill. Keep the amount, date and supplier unchanged. Never enter the payment again.
4. Have each returning owner confirm actual business funds. Confirmation recalculates bill balances and clears old reservations. Compare cash and supplier dues with the owner's records before relying on recommendations.
5. If anything is wrong, set the switch to `false`, redeploy and repeat the pause checks. Preserve the ledger and its protections. See the [technical guide](supplier-payments.md) for API details, accounting rules and rollback.
