# Arjun Invoice Manager

A web app for Arjun Sharma, a solo management consultant in Bangalore, to create invoices, save PDF copies, record payments and let clients download their own invoices.

## Week 3 delivery

The consultant can sign in and create, view, edit and delete invoices. Invoice forms support a client, invoice dates, notes and up to three item rows. Totals are calculated from the saved line items. The README provides a clean local run path and the repository includes synthetic seed records.

## Run locally

Requirements: Node.js 22.5 or newer. Node 24 LTS is recommended.

1. Clone this repository and open a terminal in its root folder.
2. On the first run, optionally set `DEMO_PASSWORD` to choose the synthetic demo account password.
3. Start the app:

```powershell
npm start
```

4. Open `http://localhost:3000` and sign in with one of the demo accounts below.
5. Choose **Create invoice**, select a client, enter the issue and due dates, add the first line item, and save.
6. Open the saved invoice to edit it, download its PDF, record a payment, or delete the demo invoice.
7. Run `npm test` from the project root to check invoice math, status rules, account seeding, PDF output and client invoice access controls.

Demo sign-ins (synthetic data only):

- Consultant: `consultant@arjun.demo`
- Client: `northstar@example.test`
- Password: `InvoiceDemo2026!`

Set `DEMO_PASSWORD` before first launch to seed a different demo password. Set `DB_PATH` to choose where SQLite stores the database. The default is `data/arjun.sqlite`.

Run the included checks with:

```powershell
npm test
```

## Deploy on Railway

1. In Railway, create a project from `laksh76777/arjun-invoice-manager` and deploy the `main` branch. `railway.json` sets `npm start` and `/health` as the deployment health check.
2. Before first launch, add `DEMO_PASSWORD` and `NODE_ENV=production` in the service Variables panel.
3. Add a persistent volume mounted at `/data`; set `DB_PATH=/data/arjun.sqlite` so invoices and payment history survive redeploys.
4. Keep Railway's supplied `PORT`.
5. In Networking, generate a public domain.
6. Open `/health` on that domain and confirm it returns `{"ok":true,"service":"arjun-invoice-manager"}`.
7. Sign in with the seeded consultant and client accounts to verify invoice management, client scoping, and PDF download.

The current live demo is at https://arjun-invoice-manager-production.up.railway.app/.

## Current feature set

- Consultant login, invoice dashboard and client list.
- Invoice create, view, edit and delete.
- PDF download for an invoice.
- Formatted PDF copies with client and date details, itemized totals, payment history and page numbering.
- Partial/full payment recording and paid, unpaid or overdue status.
- Payment history with amount, date, method and note; validation prevents overpayments and impossible dates.
- Client login and an account-scoped invoice portal.
- Client invoice PDF downloads with ownership checks for invoice details and PDF files.
- Responsive public landing page, sign-in screen and consultant dashboard with invoice totals and status charts.
- Responsive layout, keyboard focus styles, subtle transitions and reduced-motion support.
- SQLite storage and synthetic sample data.

## Data and scope

All bundled names, invoices and email addresses are synthetic. This app records payments but does not process money, send email, calculate GST or provide tax advice. SQLite data is stored locally unless `DB_PATH` is set to a persistent location.

## Weekly evidence

- Week 2 approach and risks: `docs/week-2-approach.md`
- Week 3 CRUD: `docs/week-3-delivery.md`
- Weeks 4–7 delivery and acceptance review are recorded in the `docs/` directory as those milestones are completed.
- Week 5 payment status and verification: `docs/week-5-delivery.md`
- Week 6 client portal and deployment: `docs/week-6-delivery.md`
- Week 7 acceptance review and access-control evidence: `docs/week-7-acceptance-review.md`
- Week 8 final handover: `docs/week-8-final-handover.md`
- Week 8 live walkthrough outline: `docs/week-8-presentation.md`
- Week 8 reflection: `docs/week-8-reflection.md`

## Live demo

- Live app: https://arjun-invoice-manager-production.up.railway.app/
- Health check: https://arjun-invoice-manager-production.up.railway.app/health

The Railway demo uses synthetic records. Set `DB_PATH=/data/arjun.sqlite` and mount a persistent volume at `/data` in the Railway service before relying on saved records across redeploys.

