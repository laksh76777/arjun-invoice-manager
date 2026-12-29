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
7. Run `npm test` from the project root to check invoice math, status rules, account seeding and PDF output.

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

1. In Railway, create a project from `laksh76777/arjun-invoice-manager` and deploy the `main` branch.
2. Before the first start, add `DEMO_PASSWORD` and `NODE_ENV=production` in the service Variables panel.
3. Add a persistent volume mounted at `/data`; set `DB_PATH=/data/arjun.sqlite` so saved records survive redeploys.
4. Keep Railway's supplied `PORT`; start the app with `npm start`.
5. In Networking, generate a public domain.
6. Open `/health` on that domain and confirm it returns `{"ok":true,"service":"arjun-invoice-manager"}`.
7. Sign in with the seeded consultant account to verify the deployed invoice screen and PDF download.

The current Week 3 demo is live at https://arjun-invoice-manager-production.up.railway.app/. It still uses the temporary container filesystem; the persistent volume is a Week 6 deployment task.

## Current feature set

- Consultant login, invoice dashboard and client list.
- Invoice create, view, edit and delete.
- PDF download for an invoice.
- Partial/full payment recording and paid, unpaid or overdue status.
- Payment history with amount, date, method and note; validation prevents overpayments and impossible dates.
- Client login and an account-scoped invoice portal.
- Responsive layout, SQLite storage and sample data.

## Data and scope

All bundled names, invoices and email addresses are synthetic. This app records payments but does not process money, send email, calculate GST or provide tax advice. SQLite data is stored locally unless `DB_PATH` is set to a persistent location.

## Weekly evidence

- Week 2 approach and risks: `docs/week-2-approach.md`
- Week 3 CRUD: `docs/week-3-delivery.md`
- Weeks 4–7 delivery and acceptance review are recorded in the `docs/` directory as those milestones are completed.
- Week 5 payment status and verification: `docs/week-5-delivery.md`

## Live demo

- Live app: https://arjun-invoice-manager-production.up.railway.app/
- Health check: https://arjun-invoice-manager-production.up.railway.app/health

The Railway demo uses synthetic records. Its database is on the container filesystem at this stage and can reset on a redeploy; Week 6 will configure persistent storage for the final handover.

