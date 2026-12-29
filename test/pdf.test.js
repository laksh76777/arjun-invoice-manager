import test from 'node:test';
import assert from 'node:assert/strict';
import { renderInvoicePdf } from '../lib/pdf.js';

const base={invoice:{invoice_number:'INV-PDF-TEST',issue_date:'2026-12-01',due_date:'2026-12-20',notes:''},client:{company:'Northstar Advisory',name:'Asha Rao',email:'asha@example.test'},items:[],payments:[],status:'unpaid',total:0,balance:0};

test('PDF escapes reserved text and contains the invoice summary',()=>{
  const pdf=renderInvoicePdf({...base,invoice:{...base.invoice,notes:'Review (scope) and retain \\ signed copy'},items:[{description:'Advisory (phase 1)',quantity:1,rate_inr:12500}],total:12500,balance:12500});
  const content=pdf.toString('ascii');
  assert.ok(content.startsWith('%PDF-1.4'));
  assert.match(content,/INV-PDF-TEST/);
  assert.ok(content.includes('Advisory \\(phase 1\\)'));
  assert.match(content,/%%EOF/);
});

test('long invoice content wraps across multiple valid PDF pages',()=>{
  const items=Array.from({length:30},(_,i)=>({description:`Detailed advisory work item ${i+1} with a longer description that must wrap cleanly within the printable invoice page`,quantity:1,rate_inr:100}));
  const pdf=renderInvoicePdf({...base,items,total:3000,balance:3000});
  const content=pdf.toString('ascii');
  const pageCount=Number(content.match(/\/Count (\d+)/)?.[1]);
  assert.ok(pageCount>=2,'long invoice should have at least two pages');
  assert.match(content,/startxref\n\d+\n%%EOF/);
  assert.ok(content.includes('Detailed advisory work item 30'));
});

test('empty invoices and long unbroken text still produce a valid PDF',()=>{
  const pdf=renderInvoicePdf({...base,items:[{description:'x'.repeat(180),quantity:1,rate_inr:0}],total:0,balance:0});
  const content=pdf.toString('ascii');
  assert.match(content,/\/Count 1/);
  assert.match(content,/BALANCE DUE/);
  assert.match(content,/INR 0\.00/);
  assert.match(content,/%%EOF/);
});

test('formatted PDF includes invoice sections, payment history and page numbers',()=>{
  const pdf=renderInvoicePdf({...base,items:[{description:'Operations advisory',quantity:2,rate_inr:1250}],payments:[{payment_date:'2026-12-10',amount_inr:500,mode:'Bank transfer',note:'First installment'}],status:'unpaid',total:2500,balance:2000});
  const content=pdf.toString('ascii');
  assert.match(content,/\/BaseFont \/Helvetica-Bold/);
  assert.match(content,/BILL TO/);
  assert.match(content,/PAYMENT HISTORY/);
  assert.match(content,/First installment/);
  assert.match(content,/Page 1 of 1/);
});

