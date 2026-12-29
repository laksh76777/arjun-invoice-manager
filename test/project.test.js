import test from 'node:test';
import assert from 'node:assert/strict';
import { invoiceTotal, paymentTotal, invoiceBalance, invoiceStatus, validPayment } from '../lib/billing.js';
import { renderInvoicePdf } from '../lib/pdf.js';
import { openDatabase, verifyPassword } from '../database.js';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

test('invoice totals and remaining balance use line items and payments', () => {
  const items=[{quantity:2,rate_inr:1500},{quantity:1,rate_inr:500}];
  const payments=[{amount_inr:1000}];
  assert.equal(invoiceTotal(items),3500);
  assert.equal(paymentTotal(payments),1000);
  assert.equal(invoiceBalance({},items,payments),2500);
});

test('status distinguishes paid, unpaid and overdue', () => {
  const items=[{quantity:1,rate_inr:100}];
  assert.equal(invoiceStatus({due_date:'2026-12-30'},items,[{amount_inr:100}],'2026-12-29'),'paid');
  assert.equal(invoiceStatus({due_date:'2026-12-30'},items,[],'2026-12-29'),'unpaid');
  assert.equal(invoiceStatus({due_date:'2026-12-28'},items,[{amount_inr:50}],'2026-12-29'),'overdue');
  assert.equal(invoiceStatus({due_date:'2026-12-29'},items,[{amount_inr:25}],'2026-12-29'),'unpaid');
  assert.equal(invoiceStatus({due_date:'2026-12-28'},items,[{amount_inr:100}],'2026-12-29'),'paid');
  assert.equal(invoiceStatus({due_date:'2026-12-30'},[{quantity:1,rate_inr:0}],[],'2026-12-29'),'paid');
});

test('payment inputs accept partial and exact-balance amounts with real calendar dates', () => {
  assert.equal(validPayment(25,100,'2026-12-29'),true);
  assert.equal(validPayment(100,100,'2026-12-29'),true);
  assert.equal(validPayment(0,100,'2026-12-29'),false);
  assert.equal(validPayment(-1,100,'2026-12-29'),false);
  assert.equal(validPayment(100.01,100,'2026-12-29'),false);
  assert.equal(validPayment(25,100,'2026-02-30'),false);
  assert.equal(validPayment(25,100,'not-a-date'),false);
});

test('database initializes the schema and seeded demo accounts', () => {
  const dir=mkdtempSync(path.join(tmpdir(),'arjun-invoice-'));
  try {
    const db=openDatabase(path.join(dir,'test.sqlite'));
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM clients').get().n,3);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM invoices').get().n,8);
    const user=db.prepare('SELECT password_hash FROM users WHERE email=?').get('consultant@arjun.demo');
    assert.equal(verifyPassword('InvoiceDemo2026!',user.password_hash),true);
    assert.equal(verifyPassword('wrong-password',user.password_hash),false);
    db.close();
  } finally { rmSync(dir,{recursive:true,force:true}); }
});

test('PDF output has a valid PDF header and includes invoice fields', () => {
  const pdf=renderInvoicePdf({invoice:{invoice_number:'INV-2026-001',issue_date:'2026-01-01',due_date:'2026-01-15',notes:''},client:{company:'Northstar',name:'Asha',email:'asha@example.test'},items:[{description:'Advisory',quantity:1,rate_inr:500}],payments:[],status:'unpaid',total:500,balance:500});
  assert.equal(pdf.subarray(0,8).toString(),' %PDF-1.4'.trimStart());
  assert.ok(pdf.includes(Buffer.from('INV-2026-001')));
  assert.ok(pdf.includes(Buffer.from('%%EOF')));
});

