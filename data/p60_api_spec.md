# API specification: Arjun Sharma (Independent Consultant)

Roles: consultant (admin), client. Base path `/api/v1`. JSON; errors as RFC 7807 problem details; bearer token auth.

## Workflow endpoints
| Method and path | Purpose |
|---|---|
| `POST /invoices/{id}/pdf` | render PDF |
| `POST /invoices/{id}/mark-paid` | record payment |
| `GET /me/invoices` | client view |

## Resource endpoints
| Resource | Endpoints | Writable fields |
|---|---|---|
| users | `GET/POST /users`, `GET/PATCH/DELETE /users/{user_id}` | full_name, email, role |
| clients | `GET/POST /clients`, `GET/PATCH/DELETE /clients/{client_id}` | user_id, company, gstin |
| invoices | `GET/POST /invoices`, `GET/PATCH/DELETE /invoices/{invoice_id}` | client_id, invoice_number, issue_date, due_date, status |
| invoice_items | `GET/POST /invoice_items`, `GET/PATCH/DELETE /invoice_items/{item_id}` | invoice_id, description, quantity, rate_inr |
| payments | `GET/POST /payments`, `GET/PATCH/DELETE /payments/{payment_id}` | invoice_id, paid_on, mode |

