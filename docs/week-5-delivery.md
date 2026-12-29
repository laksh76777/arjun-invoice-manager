# Week 5 — Payment status tracking

## What was built

The consultant invoice detail page records each payment with an amount, date, method and note. Each saved payment is shown in the invoice's payment history. The dashboard and invoice list calculate the current balance and display Paid, Unpaid or Overdue from the invoice total, payments received and due date. The consultant can filter invoices by status. Clients can see their own invoice status and history without access to payment-entry controls.

Payment recording rejects zero or negative amounts, amounts above the remaining balance, malformed dates and impossible calendar dates. A partial payment reduces the balance but leaves the invoice unpaid before its due date, or overdue after its due date. A full payment changes the status to Paid.

## Acceptance check

| Requirement | Evidence |
| --- | --- |
| Record a payment | Invoice detail payment form and `POST /invoices/:id/payments` |
| See payment history and remaining balance | Invoice detail page lists dated payments and recalculates balance |
| Paid, unpaid and overdue states | Shared billing rules drive dashboard, filter list, detail page and PDF |
| Prevent invalid payment entries | `validPayment` rejects invalid amounts and invalid calendar dates |
| Keep client view scoped | Client portal shows only invoices assigned to the signed-in client |

## Verification

Run `npm test` in the repository root. Unit checks cover partial and full payment status, exact due-date behavior, overdue balances, zero-value invoices and payment input boundaries. The app's invoice create/edit/delete, payment recording, status filtering, client scoping and PDF download were also exercised against the local HTTP server during project integration work.

## How to try it

Sign in as `consultant@arjun.demo` using the README demo password, open an invoice and add a partial payment. Confirm the remaining balance and payment history, then add the exact remaining balance and confirm the status changes to Paid. The demo database is synthetic.

