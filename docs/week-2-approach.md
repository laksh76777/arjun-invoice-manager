# Week 2 — Approach, tools and risks

## Proposed approach

I reviewed the independent consultant brief and the supplied requirements, schema and API/data dictionary packs. The product is an invoice workflow, not a store checkout: a consultant needs to maintain client records, create and edit invoices, save a PDF, record payment events and see who still owes money. Clients need a simple authenticated portal limited to their own invoices.

I chose a dependency-light Node.js stack for a small single-consultant app: Node's built-in HTTP server, SQLite through `node:sqlite`, server-rendered HTML and CSS, and a small PDF writer. This keeps local setup straightforward and avoids adding a second service before the data model is stable. The project uses the supplied packs as requirements references and records its runtime schema in `database.js`.

Implementation order:
1. Set up the schema, synthetic seed data, sign-in and invoice CRUD.
2. Render invoice PDFs from saved invoice and client data.
3. Record partial or full payments; derive paid, unpaid and overdue status.
4. Add client account scoping and invoice download portal.
5. Verify the acceptance criteria, document deployment settings and review remaining risks.

## Main risks and mitigations

| Risk | Effect | Mitigation / current status |
| --- | --- | --- |
| Invoice data disappears on a restart or redeploy | Lost invoice and payment records | Local SQLite file; deployment requires a persistent volume mounted at `/data`. |
| A client sees another client's invoice | Confidentiality breach | Client routes check the signed-in account's `client_id`; unauthorized invoice IDs return not found. |
| Wrong status from partial payment or due date | Misleading collection view | Status is derived from total payments, invoice total and due date; unit checks cover paid, unpaid and overdue cases. |
| Invalid or duplicate invoice data | Incorrect records or failed writes | Validate amounts/dates, require a client and at least one item, and enforce invoice number uniqueness in SQLite. |
| PDF layout breaks on long user text | Hard-to-read invoice | PDF output uses a bounded number of line items; test representative invoice fields and keep content plain text. |
| Demo credentials are reused for real clients | Unauthorized access | Seed is synthetic only; change `DEMO_PASSWORD` before first deployed run and replace demo access before real use. |
| Deployment has no persistent disk or environment setup | App appears available but data is lost | Document `DB_PATH`, `PORT`, health route and volume requirements; verify deployment health before submission. |

## Open questions for mentor/client

- Is GST calculation or GSTIN display required, or should the first release remain a basic invoice tracker?
- Should clients be invited by email, or will the consultant create credentials manually?
- Is the PDF expected to follow a supplied brand/template or include a specific tax format?
- Which hosting provider and persistent-storage option should be used for the final deployed URL?

## Week 2 evidence

The first implementation uses Node.js, SQLite, responsive HTML/CSS and local PDF generation. The code and evidence are in this repository. Mentor confirmation is still external and must be recorded by the mentor; this document does not claim that confirmation.

