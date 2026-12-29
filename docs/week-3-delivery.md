# Week 3 — Invoice CRUD delivery

## Delivered

- Consultant login and dashboard.
- Client list with invoice counts.
- Create, view, edit and delete invoice flows.
- Line item validation and computed invoice totals.
- Responsive invoice list and status filtering.
- SQLite schema and synthetic seed data.

## Run and verify

Follow the root README. Run `npm test`. Sign in as the consultant, create an invoice for a demo client, edit it, open its detail page and delete it. The app enforces a client, valid date range, at least one line item, positive quantity, non-negative rates and unique invoice numbers.

## Evidence

Repository: https://github.com/laksh76777/arjun-invoice-manager
The review table in `week-7-acceptance-review.md` maps CRUD criteria to the implementation and checks.

## Live evidence

- Live demo: https://arjun-invoice-manager-production.up.railway.app/
- Health: https://arjun-invoice-manager-production.up.railway.app/health returned `{"ok":true,"service":"arjun-invoice-manager"}`.
- Live consultant sign-in and invoice creation were checked. Local HTTP checks verified create, view, edit, delete and client ownership protection.
- Automated checks: 4 passed.
- The demo currently stores SQLite inside the container and may reset during a redeploy. Durable deployment storage is scheduled in Week 6.

