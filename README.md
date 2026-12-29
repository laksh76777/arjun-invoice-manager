# Arjun Invoice Manager

Invoice and payment tracking for a solo consulting practice. The consultant can manage invoices and payment records; each client can view and download only invoices belonging to their account.

**Live demo:** [arjun-invoice-manager-production.up.railway.app](https://arjun-invoice-manager-production.up.railway.app/) · **Health:** [/health](https://arjun-invoice-manager-production.up.railway.app/health) · **Final handover:** [Week 8](docs/week-8-final-handover.md)

## Features

- Consultant sign-in, dashboard, client list, and invoice status totals.
- Create, view, edit, and delete invoices with itemized INR totals.
- Record partial or full payments with date, method, and note; calculate outstanding balance and paid, unpaid, or overdue status.
- Generate formatted invoice PDFs with client details, line items, payment history, and page numbering.
- Client portal with account-scoped invoice list, detail, and PDF download. A client cannot open another client's invoice or PDF.
- Responsive landing, sign-in, dashboard, and client pages; keyboard focus styles and reduced-motion support.
- SQLite persistence with configurable database path and synthetic demo records.

## Run locally

Requirements: Node.js 22.5 or newer (Node 24 LTS recommended).

```powershell
npm start
```

Open `http://localhost:3000` and sign in with one of these synthetic accounts:

| Role | Email | Password |
| --- | --- | --- |
| Consultant | `consultant@arjun.demo` | `InvoiceDemo2026!` |
| Client | `northstar@example.test` | `InvoiceDemo2026!` |

Set `DEMO_PASSWORD` before the first launch to seed a different password. Set `DB_PATH` to choose the SQLite file; the default is `data/arjun.sqlite`.

## Verification

Run the automated checks from the project root:

```powershell
npm test
```

The suite checks billing totals and status rules, payment validation, seeded demo accounts, PDF formatting, and client access control. In particular, it verifies that the client can download its own invoice PDF, gets a not-found response for another client's invoice and PDF, and cannot use consultant-only edit, delete, or payment actions. The criterion-to-evidence summary is in [Week 7 acceptance review](docs/week-7-acceptance-review.md).

## Deploy on Railway

1. Deploy the `main` branch of this repository with `npm start` (configured in `railway.json`).
2. Set `NODE_ENV=production` and `DEMO_PASSWORD` in service variables.
3. Mount a persistent volume at `/data` and set `DB_PATH=/data/arjun.sqlite` if records should survive service redeploys.
4. Keep Railway's supplied `PORT`, generate a public domain, then check `/health`.
5. Sign in with both demo roles and check invoice ownership and PDF download in the live app.

The health response confirms the service is responding; it does not verify that a persistent volume is configured. Confirm the volume and database path in Railway before relying on saved records across redeploys.

## Scope and data

All bundled names, email addresses, and invoices are synthetic. Payments are recorded manually; the app does not collect money, send email, calculate GST, or provide tax advice. Before real use, replace demo credentials and configure appropriate storage and account provisioning.

## Project evidence

- Weeks 1–5: planning, approach, CRUD, PDF and payment delivery in [`docs/`](docs/).
- Week 6: responsive redesign, client PDF path, and deployment notes in [delivery review](docs/week-6-delivery.md).
- Week 7: access acceptance criteria and automated regression evidence in [acceptance review](docs/week-7-acceptance-review.md).
- Week 8: [final handover](docs/week-8-final-handover.md), [presentation](docs/week-8-presentation.html), [presentation notes](docs/week-8-presentation.md), and [one-page reflection](docs/week-8-reflection.md).

