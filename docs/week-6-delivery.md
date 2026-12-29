# Week 6 — Client portal and deployed app

## What was built

Client accounts sign in at the same login page as the consultant. The client portal lists only invoices assigned to the signed-in client's account, with current payment status, due date and balance. Opening an invoice shows its details and payment history with a **Download PDF** action. The client view has no edit, delete or payment-entry controls. Requests for another client's invoice return not found.

The Node service is deployed on Railway and exposes `/health` for deployment checks. `railway.json` records the start command, health path and restart behavior. SQLite uses `DB_PATH`; on Railway it should point at `/data/arjun.sqlite` with a persistent volume mounted at `/data` so invoice and payment records remain available after redeploys.

The Week 6 UI pass is included in the deployed codebase: a public landing page, refreshed sign-in, and a responsive consultant dashboard with billed, outstanding and collected totals plus invoice-status and monthly-activity charts. Invoice, form and detail views share the updated layout, status colors and keyboard-visible focus styles. Motion rules respect `prefers-reduced-motion`; the versioned stylesheet URL avoids serving the previous cached CSS after deploy. PDF downloads use a consistent invoice header, client and due-date panel, item columns, payment history, totals and page numbering; long invoices flow onto additional pages.

## Acceptance check

| Requirement | Evidence |
| --- | --- |
| Client login | Seeded client account `northstar@example.test` uses the demo password from README |
| View assigned invoices | `/portal` filters invoices using the authenticated client's ID |
| Download invoice PDFs | Client invoice detail links to the same access-checked PDF route |
| Account isolation | Server returns 404 for a client requesting another client's invoice |
| Deployed URL and health check | Live URL and `/health` are linked in README |
| Deployment persistence | Railway volume mount `/data` and `DB_PATH=/data/arjun.sqlite` preserve SQLite data |

## Verify the handover

1. Open the live URL and sign in as the client account shown in README.
2. Confirm the client sees only Northstar invoices and can download a PDF.
3. Sign in as the consultant and confirm invoice creation and payment tracking are available.
4. Check `/health` returns `{"ok":true,"service":"arjun-invoice-manager"}`.
5. On Railway, confirm a volume is mounted at `/data` and `DB_PATH` is `/data/arjun.sqlite` before relying on persistence.
6. Run `npm test` from the repository root for local checks.

The client detail action links directly to `/invoices/:id/pdf`. The PDF route applies the same signed-in client ownership check as the invoice detail route and sends the file as a private, non-cacheable attachment.

The app uses synthetic demo records. No real client information is included.

