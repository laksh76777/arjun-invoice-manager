# Arjun Invoice App — Data Pack Inventory

## Project summary

Arjun Sharma is a solo management consultant in Bangalore who bills roughly 8–10 clients monthly. The requested app replaces Word invoices and notebook tracking with invoice CRUD, PDF generation, paid/unpaid/overdue tracking, and a client portal for viewing and downloading each client’s own invoices.

## Supplied files

| File | Contents / quality notes | Acceptance criteria supported |
|---|---|---|
| `p60_requirements.md` | Client brief, consultant/client roles, functions, and acceptance criteria. It does not define tax, invoice numbering, overdue timing, or post-send edit/delete policy. | All five at product level |
| `p60_schema_and_seed.sql` | Five-table schema and synthetic rows; inserted foreign keys resolve. Rates are text, status has no DB constraint, and payments have no amounts. | CRUD, PDF source data, payment status, client access design; not deployment |
| `p60_api_spec.md` | JSON `/api/v1` routes, bearer-auth convention, RFC 7807 errors, and PDF/mark-paid/client-list workflows. Login issuance and per-client authorization are not detailed. | CRUD, PDF, payment, client portal; deployment is outside API detail |
| `p60_data_dictionary.md` | Column meanings/examples and expected row counts; notes the synthetic data. It does not define payment/status or ownership behavior. | Helps interpret all database-backed criteria; not deployment |

## Supplied tools

| Tool | Intended use |
|---|---|
| VS Code | Edit code and use language/formatting extensions |
| Git + GitHub | Version control and public repository evidence |
| XAMPP | Local Apache/MySQL/PHP environment if choosing PHP |
| Node.js | JavaScript runtime if choosing a Node stack |
| MySQL Community Server | Relational database |
| DBeaver Community | Inspect tables and queries |
| Postman | Exercise API endpoints |
| Railway.app | Candidate host for app/database deployment |
| Mailtrap | Email sandbox if invoice notifications are later agreed; email is not currently in scope |

The tools list does not provide an app scaffold or packages. The project still needs a framework, password hashing/session middleware, and a PDF renderer.

## Schema and sample data

| Table | Rows | Main relationship and purpose |
|---|---:|---|
| `users` | 11 | Consultant/admin and client identities |
| `clients` | 10 | Client profile linked to `users.user_id`; includes company and GSTIN |
| `invoices` | 60 | Client, invoice number, issue/due dates, and status |
| `invoice_items` | 140 | Invoice line descriptions, quantities, and INR rates |
| `payments` | 36 | Invoice, payment date, and payment mode |

The SQL has foreign-key references from clients to users, invoices to clients, and invoice items/payments to invoices. The inserted rows have no orphan references. Invoice numbers are unique in the supplied sample. Two user IDs link to multiple client rows (`U0009` to three, `U0002` to two), so the intended login-to-client relationship needs confirmation.

All sample data is synthetic. Invoice statuses in the seed are 31 paid, 17 unpaid, and 12 overdue. Payment rows cover 28 invoices; some invoices marked paid have no payment row, and some marked unpaid/overdue have payment rows. Since payments have no amount field, the sample cannot show whether those are partial payments. Treat these as data questions, not as reliable business rules.

## API spec notes

- Roles are `consultant` (admin) and `client`; base path is `/api/v1`.
- JSON responses, bearer-token authentication, and RFC 7807 problem-detail errors are specified.
- Resource routes cover users, clients, invoices, invoice items, and payments.
- Workflow routes include `POST /invoices/{id}/pdf`, `POST /invoices/{id}/mark-paid`, and `GET /me/invoices`.

## Gaps to resolve before building

1. There is no login/token-issuance endpoint in the listed API routes.
2. Client ownership checks are not specified for invoice list, detail, or PDF routes. `GET /me/invoices` suggests a scoped list, but PDF authorization needs an explicit rule.
3. `invoice_items.rate_inr` is `VARCHAR(100)` even though it represents money; use a decimal type in the app/database and validate non-negative values.
4. `invoices.status` is free text with no allowed-value constraint or due-date rule.
5. `payments` has no payment amount, so partial payment and reconciliation cannot be represented. The API also allows generic payment edits/deletes without describing how invoice status changes.
6. The brief does not mention tax, currency beyond the INR sample, invoice numbering, edit/delete behavior after sending, or required PDF branding.
7. The API spec says users are writable through general resource routes, but does not state which role may perform each operation.
8. Sample invoice numbers are distinct, but `invoice_number` has no unique constraint. Add one after confirming the numbering scope.

## Week 1 decisions to carry forward

- Keep payment collection out of scope; record a payment/status only.
- Compute invoice totals from line items instead of storing an independently editable total.
- Confirm whether `overdue` is derived from unpaid + past due date or manually selected.
- Enforce client-level ownership in all portal queries and PDF downloads.
- Confirm the questions above with the mentor/client before locking the schema and API.

