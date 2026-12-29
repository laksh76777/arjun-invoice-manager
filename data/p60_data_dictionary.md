# Data dictionary: Arjun Sharma (Independent Consultant)

All data is synthetic (seeded generator), created for training. Names, companies and figures are fictional.

## Files
- `p60_requirements.md`
- `p60_schema_and_seed.sql`
- `p60_api_spec.md`

## users (11 rows)
| Column | Type | Example | Links to |
|---|---|---|---|
| user_id | text | U0001 |  |
| full_name | text | Mira Verma |  |
| email | text | user1@example.com |  |
| role | text | client |  |

## clients (10 rows)
| Column | Type | Example | Links to |
|---|---|---|---|
| client_id | text | CL0001 |  |
| user_id | text | U0010 | users.user_id |
| company | text | Client 1 |  |
| gstin | text | XXFIC0000 |  |

## invoices (60 rows)
| Column | Type | Example | Links to |
|---|---|---|---|
| invoice_id | text | INV0001 |  |
| client_id | text | CL0005 | clients.client_id |
| invoice_number | text | FY26-0001 |  |
| issue_date | date | 2026-07-23 |  |
| due_date | date | 2026-08-07 |  |
| status | text | overdue |  |

## invoice_items (140 rows)
| Column | Type | Example | Links to |
|---|---|---|---|
| item_id | text | IT0001 |  |
| invoice_id | text | INV0016 | invoices.invoice_id |
| description | text | Market study |  |
| quantity | integer | 1 |  |
| rate_inr | text | 12000 |  |

## payments (36 rows)
| Column | Type | Example | Links to |
|---|---|---|---|
| payment_id | text | PAY0001 |  |
| invoice_id | text | INV0057 | invoices.invoice_id |
| paid_on | date | 2026-10-05 |  |
| mode | text | NEFT |  |

