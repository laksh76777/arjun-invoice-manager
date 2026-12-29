# Week 4 — PDF generation

## Delivered

- Downloadable PDF generated from saved invoice, client, line items, payments, balance and current status.
- Consultant and account-scoped client invoice pages both provide the PDF download.
- PDF attachments are private and not cached publicly.
- Long descriptions wrap and the renderer creates additional pages when invoice content exceeds one page.

## Evidence and verification

- `lib/pdf.js` creates the document from database-backed invoice details.
- Automated PDF checks validate the header, escaping, invoice content, end marker and multi-page output.
- The live invoice detail page was used to download a PDF successfully.
- Live app: https://arjun-invoice-manager-production.up.railway.app/
- Repository: https://github.com/laksh76777/arjun-invoice-manager

