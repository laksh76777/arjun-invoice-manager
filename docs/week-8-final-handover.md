# Week 8 — Final handover

## Project

Arjun Invoice Manager is a small invoice and payment tracking app for a solo consultant. The consultant can manage invoices and payments; each client can see and download only their own invoices. The app uses synthetic data and does not process payments or calculate GST.

## Review links

- Live app: https://arjun-invoice-manager-production.up.railway.app/
- Health check: https://arjun-invoice-manager-production.up.railway.app/health
- Source and run guide: https://github.com/laksh76777/arjun-invoice-manager
- Week 7 acceptance review: `docs/week-7-acceptance-review.md`
- Week 6 client portal and deployment: `docs/week-6-delivery.md`

## How to run it

Use Node.js 22.5 or newer. Clone the repository, run `npm start`, and open `http://localhost:3000`. Demo accounts and the optional `DEMO_PASSWORD` and `DB_PATH` settings are documented in the root README. Run `npm test` to check billing rules, PDF generation, seeded accounts, and client access controls.

For Railway, deploy `main`, keep Railway's `PORT`, set `NODE_ENV=production`, and set `DB_PATH=/data/arjun.sqlite` with a persistent volume mounted at `/data`. Open `/health` after deploy. Confirm the volume and variable in Railway before relying on records surviving a redeploy; the live health check alone does not prove storage persistence.

## Product owner walkthrough

1. Open the live app and sign in with the consultant demo account.
2. Show the dashboard, invoice list and status filter; open an invoice to show line items, totals, payment history and PDF download.
3. Open the client portal in a separate session as `northstar@example.test`. Show the account-scoped invoice list, invoice detail and **Download PDF** action.
4. Explain the access check: `test/access.test.js` verifies that the client can open and download its own invoice while a different client's invoice detail and PDF both return 404.
5. Open the repository and show `server.js`, `lib/billing.js`, `lib/pdf.js`, and the Week 3–7 evidence docs.
6. Open `/health` and show the active Railway deployment.

## Assumptions and limits

- Currency is INR, with totals from line items and no tax calculation.
- Payments are recorded manually; no money is collected by the app.
- Overdue means a positive balance after the due date.
- Each client login maps to one client record; access is limited to that client's invoices.
- Bundled accounts and invoices are synthetic. Replace demo credentials and configure persistent storage before operational use.
- The current app is a compact Node.js implementation because Node was available in the workspace; the project portal listed Laravel/Django as a skill area, not a required framework.

## With more time

Add automated browser coverage for the consultant's complete create/edit/delete journey, a richer API and deployment guide, production account provisioning, and a review of backup and restore procedures for the Railway volume. Keep the client ownership regression test in the release checks.
