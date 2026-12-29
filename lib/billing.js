export function invoiceTotal(items) {
  return items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.rate_inr), 0);
}
export function paymentTotal(payments) {
  return payments.reduce((sum, payment) => sum + Number(payment.amount_inr), 0);
}
export function invoiceStatus(invoice, items, payments, today = new Date().toISOString().slice(0,10)) {
  const total = invoiceTotal(items);
  const paid = paymentTotal(payments);
  if (paid + 0.005 >= total) return 'paid';
  return invoice.due_date < today ? 'overdue' : 'unpaid';
}
export function invoiceBalance(invoice, items, payments) {
  return Math.max(0, invoiceTotal(items) - paymentTotal(payments));
}
export function normalizeStatus(value) {
  return ['paid','unpaid','overdue'].includes(value) ? value : 'unpaid';
}

