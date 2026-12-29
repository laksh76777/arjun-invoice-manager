# Week 7 — Integration and acceptance review

Review date: 29 December 2026

| Acceptance criterion | Evidence | Status |
| --- | --- | --- |
| Invoice create, edit, view and delete | Consultant routes in `server.js`; Week 3 walkthrough; local checks | Met |
| PDF generation | `lib/pdf.js`; consultant and client download links; PDF format and multi-page checks | Met |
| Paid, unpaid and overdue tracking | `lib/billing.js`; payment history and status filters; Week 5 cases | Met |
| Client login and own-invoice downloads | Client portal at `/portal`; client detail **Download PDF** action; `test/access.test.js` verifies own invoice access and rejects another client's invoice and PDF | Met |
| Deployed live URL | Railway production URL and `/health`; latest commit `dbaaacd` is active | Met |

## Gap closed

The first Week 6 live review found that client invoice details did not display the PDF action even though the PDF route existed. Commit `dbaaacd` adds the client-visible download link. The route applies the same ownership check before returning invoice details or PDF content. An integration test now signs in as the Northstar demo client, verifies its invoice page and PDF, and confirms that Blue Oak's invoice page and PDF both return 404.

## Verification

- `npm test`: 10 checks passed, including the live HTTP client-access test.
- Railway `/health`: returns `{"ok":true,"service":"arjun-invoice-manager"}`.
- Live client demo: sign in as `northstar@example.test`, open `INV-2026-0007`, and use **Download PDF**.
- Deployment: Railway shows the GitHub deployment for `Week 6: enable client invoice PDF downloads` as active.

## Remaining items

- No Week 7 acceptance gaps remain in the checked deliverables.
- Mentor sign-off is still a separate review and is not claimed here.
- Week 8 handover and final internship submission remain.
