# Week 1 — Arjun Invoice App Plan

**Client:** Arjun Sharma, independent consultant in Bangalore  
**Goal:** Replace Word invoices and notebook payment tracking with a small, secure invoice app for 8–10 clients per month.

## Brief restated in five sentences

1. Arjun is a solo management consultant in Bangalore who serves a small client base (“billing 8-10 clients a month”).
2. His current work is manual (“creating invoices in Word and tracking payments in a notebook”).
3. The new app must support invoice creation through deletion (“Invoice CRUD (create, edit, view, delete)”).
4. It must make invoices downloadable and track their payment state (“save them as PDF, track payment status (paid/unpaid/overdue)”).
5. Clients need a portal and the finished system must be deployed (“give my clients a simple portal to download their invoices”; “deployed live URL”).

## Proposed approach

Use **Node.js + Express + MySQL**, server-rendered pages, session-based sign-in, and a PDF library. Node.js, npm, and the MySQL client are available in the current workspace; PHP and Composer are not. The portal tags Laravel/Django as skills, so confirm Node is acceptable even though the brief says the stack is the developer’s choice. Keep the scope to manual invoice and payment tracking—there is no payment gateway in the brief. Treat an invoice as overdue when its due date has passed and it is not paid, pending the client’s confirmation.

## Acceptance criteria mapped to the schedule

| Acceptance criterion | Planned week | Evidence to show | Open item |
|---|---:|---|---|
| Create, edit, view, and delete invoices | 3 | Consultant screens/API, validation, and a short CRUD walkthrough | Confirm edit/delete rules after sending |
| Generate an invoice PDF | 4 | Downloaded PDF with invoice number, client, dates, line items, and total | Confirm branding and tax fields |
| Track paid, unpaid, and overdue | 5 | Status view plus examples of unpaid, paid, and overdue invoices | Confirm partial payments and overdue cutoff |
| Client login and own-invoice downloads | 6 | Client sign-in, invoice list, PDF download, and access-control checks | Add/confirm login route and client ownership rules |
| Deployed live URL | 6, verified in 7 | Live smoke-check and the URL in the README/submission | Railway is proposed; hosting/account still needs confirmation |

Week 1 is discovery and the plan; Week 2 is the approach and risk review with the mentor. Week 7 checks each criterion against evidence and closes gaps. Week 8 packages the work, gives a walkthrough, and records assumptions and lessons.

## Risks and questions for the client

- **Money and tax:** The seed has INR rates but no tax fields or invoice totals. Confirm GST/tax, currency, rounding, and whether GSTIN should appear on PDFs.
- **Payment records:** The schema has payment date and mode but no amount, while invoices also store status. Confirm whether partial payments are allowed and whether status is derived from payments or set manually.
- **Overdue rule:** Confirm the due-date cutoff, time zone, and any grace period.
- **Invoice lifecycle:** Confirm numbering format, whether sent invoices can be edited/deleted, and whether deletion should be soft deletion.
- **Client access:** Confirm whether each login belongs to exactly one client record and that clients can only list/download their own invoices.
- **PDF and deployment:** Confirm required branding/fields and where the live app should be hosted. Use environment variables for secrets and keep synthetic seed data out of production.

## Week 1 completion target

Submit this plan with the README-style data inventory, a GitHub repository link, and a demo link when those exist. The data-pack inventory notes synthetic sample data and flags the schema/API questions above for mentor confirmation before implementation.

