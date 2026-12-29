# Arjun Invoice Manager

A web app for Arjun Sharma, a solo management consultant in Bangalore, to create invoices, save PDF copies, record payments and let clients download their own invoices.

## Week 3 delivery

The consultant can sign in and create, view, edit and delete invoices. Invoice forms support a client, invoice dates, notes and up to three item rows. Totals are calculated from the saved line items. The README provides a clean local run path and the repository includes synthetic seed records.

## Run locally

Requirements: Node.js 22.5 or newer. Node 24 LTS is recommended.

```powershell
npm start
```

Then open `http://localhost:3000`.

Demo sign-ins (synthetic data only):

- Consultant: `consultant@arjun.demo`
- Client: `northstar@example.test`
- Password: `InvoiceDemo2026!`

Set `DEMO_PASSWORD` before first launch to seed a different demo password. Set `DB_PATH` to choose where SQLite stores the database. The default is `data/arjun.sqlite`.

Run the included checks with:

```powershell
npm test
```

## Current feature set

- Consultant login, invoice dashboard and client list.
- Invoice create, view, edit and delete.
- PDF download for an invoice.
- Partial/full payment recording and paid, unpaid or overdue status.
- Client login and an account-scoped invoice portal.
- Responsive layout, SQLite storage and sample data.

## Data and scope

All bundled names, invoices and email addresses are synthetic. This app records payments but does not process money, send email, calculate GST or provide tax advice. SQLite data is stored locally unless `DB_PATH` is set to a persistent location.

## Weekly evidence

- Week 2 approach and risks: `docs/week-2-approach.md`
- Week 3 CRUD: `docs/week-3-delivery.md`
- Weeks 4–7 delivery and acceptance review are recorded in the `docs/` directory as those milestones are completed.

## Live demo

- Live app: https://arjun-invoice-manager-production.up.railway.app/
- Health check: https://arjun-invoice-manager-production.up.railway.app/health

The Railway demo uses synthetic records. Its database is on the container filesystem at this stage and can reset on a redeploy; Week 6 will configure persistent storage for the final handover.

