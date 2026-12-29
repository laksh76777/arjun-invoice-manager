# Week 8 — Live walkthrough outline

**Goal:** Show the product owner how to verify invoice management, client access, PDF output, and the deployed app without help.

## 1. Start with the client problem

Arjun was creating invoices in Word and tracking payments in a notebook. This app keeps invoice records, balances, statuses, and downloadable client copies together. It records payments but does not move money or calculate tax.

## 2. Show the consultant workflow

Sign in as `consultant@arjun.demo`. Open the dashboard and invoice list. Filter by payment status, open an invoice, and point out the items, computed total, payment history, balance, and PDF download. The invoice form supports create and edit; the detail page includes delete and payment recording for the consultant.

## 3. Show the client workflow

Sign in as `northstar@example.test`. The portal lists invoices for that client account only. Open `INV-2026-0007`, show the **Download PDF** action and payment summary, then describe the automated ownership check: `test/access.test.js` verifies own-account access and confirms another client's invoice page and PDF return 404.

## 4. Show the implementation and deployment

In GitHub, open `server.js` for routes and access checks, `lib/billing.js` for totals and status rules, and `lib/pdf.js` for PDF output. Show `docs/week-7-acceptance-review.md` for the criterion-to-evidence map. Open the Railway live app and `/health`.

## 5. Close with operational notes

The repository README has local setup and demo sign-ins. Before real use, change demo credentials and verify a persistent Railway volume at `/data` with `DB_PATH=/data/arjun.sqlite`. The current data is synthetic. More time would go to browser automation for consultant CRUD, deployment backups, and production account provisioning.
