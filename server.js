import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { openDatabase, verifyPassword } from './database.js';
import { invoiceStatus, invoiceTotal, paymentTotal, invoiceBalance, validPayment } from './lib/billing.js';
import { renderInvoicePdf } from './lib/pdf.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = openDatabase(process.env.DB_PATH || path.join(__dirname,'data','arjun.sqlite'));
const sessions = new Map();
const loginAttempts = new Map();
const SESSION_MS = 8 * 60 * 60 * 1000;
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const money = value => `INR ${Number(value || 0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const today = () => new Date().toISOString().slice(0,10);
const statusLabel = s => ({paid:'Paid',unpaid:'Unpaid',overdue:'Overdue'}[s] || 'Unpaid');

function send(res, code, body, type='text/html; charset=utf-8', headers={}) {
  res.writeHead(code, {'Content-Type':type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; style-src 'self'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'self'", ...headers});
  res.end(body);
}
function redirect(res, to, headers={}) { res.writeHead(303,{Location:to,'Cache-Control':'no-store',...headers});res.end(); }
function cookieValue(req, name) {
  const raw=req.headers.cookie||''; const part=raw.split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='));
  return part ? decodeURIComponent(part.slice(name.length+1)) : '';
}
function userFor(req) {
  const id=cookieValue(req,'sid'); const session=sessions.get(id);
  if (!session || session.expires<Date.now()) { if(id) sessions.delete(id); return null; }
  session.expires=Date.now()+SESSION_MS;
  return {...session.user,sessionId:id,csrf:session.csrf};
}
function requireUser(req,res,role) {
  const user=userFor(req);
  if (!user) { redirect(res,'/login'); return null; }
  if (role && user.role!==role) { send(res,403,layout('Access denied',user,'<h1>Access denied</h1><p>This page is not available for this account.</p>'));return null; }
  return user;
}
function layout(title,user,content,notice='') {
  const home=user?(user.role==='consultant'?'/dashboard':'/portal'):'/';
  const links=user?.role==='consultant'?'<a href="/dashboard">Overview</a><a href="/invoices">Invoices</a><a href="/clients">Clients</a>':user?.role==='client'?'<a href="/portal">Your invoices</a>':'<a href="/#features">Features</a><a href="/login">Client portal</a>';
  const nav=`<header class="site-header"><div class="nav-wrap"><a class="brand" href="${home}"><span class="brand-mark">A</span><span>Arjun<span class="brand-light">Invoice Manager</span></span></a><nav class="main-nav" aria-label="Main navigation">${links}</nav><div class="nav-actions">${user?`<span class="profile-chip"><span class="avatar">${esc(user.email.slice(0,1).toUpperCase())}</span><span class="profile-email">${esc(user.email)}</span></span><form method="post" action="/logout"><input type="hidden" name="csrf" value="${esc(user.csrf)}"><button class="nav-signout">Sign out</button></form>`:`<a class="nav-login" href="/login">Sign in</a><a class="button primary nav-cta" href="/login">Open workspace</a>`}</div></div></header>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f5f7fb"><meta name="description" content="A clear, simple invoice and payment workspace for independent consultants."><title>${esc(title)} · Arjun Invoice Manager</title><link rel="stylesheet" href="/style.css?v=week6-modern"></head><body>${nav}<main class="site-main ${user?'app-main':''}">${notice}${content}</main><footer class="footer"><span>Arjun Invoice Manager</span><span>Simple invoice admin · synthetic demo data</span></footer></body></html>`;
}
function noticeHtml(message,type='success') { return message?`<div class="notice ${type}" role="status">${esc(message)}</div>`:''; }
async function readBody(req) {
  const chunks=[];let size=0;
  for await(const chunk of req){size+=chunk.length;if(size>100000)throw new Error('Request too large');chunks.push(chunk);}
  return Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString('utf8')));
}
function verifyCsrf(user,body) { return Boolean(user && body.csrf && body.csrf===user.csrf); }
function newSession(user) {
  const id=randomBytes(32).toString('hex'); const csrf=randomBytes(24).toString('hex');
  sessions.set(id,{user,csrf,expires:Date.now()+SESSION_MS}); return {id,csrf};
}
function loginLimited(ip) {
  const now=Date.now();const entry=loginAttempts.get(ip)||{count:0,start:now};
  if(now-entry.start>60000){entry.count=0;entry.start=now;} entry.count++;loginAttempts.set(ip,entry);return entry.count>8;
}
function getInvoice(id) {
  if(!/^\d+$/.test(String(id)))return null;
  const invoice=db.prepare('SELECT i.*,c.name AS client_name,c.company AS client_company,c.email AS client_email,c.gstin AS client_gstin FROM invoices i JOIN clients c ON c.id=i.client_id WHERE i.id=?').get(Number(id));
  if(!invoice)return null;
  const items=db.prepare('SELECT * FROM invoice_items WHERE invoice_id=? ORDER BY id').all(invoice.id);
  const payments=db.prepare('SELECT * FROM payments WHERE invoice_id=? ORDER BY payment_date,id').all(invoice.id);
  return {invoice,client:{id:invoice.client_id,name:invoice.client_name,company:invoice.client_company,email:invoice.client_email,gstin:invoice.client_gstin},items,payments,total:invoiceTotal(items),paid:paymentTotal(payments),balance:invoiceBalance(invoice,items,payments),status:invoiceStatus(invoice,items,payments)};
}
function invoiceRows(rows,showClient=true) {
  if(!rows.length)return '<tr><td colspan="6" class="empty">No invoices match this view.</td></tr>';
  return rows.map(({invoice,client,total,balance,status})=>`<tr><td><a href="/invoices/${invoice.id}">${esc(invoice.invoice_number)}</a></td>${showClient?`<td>${esc(client.company)}</td>`:''}<td>${esc(invoice.due_date)}</td><td>${money(total)}</td><td><span class="pill ${status}">${statusLabel(status)}</span></td><td>${money(balance)}</td></tr>`).join('');
}
function invoiceBundles(filter='') {
  const sql=filter?`SELECT i.id FROM invoices i WHERE i.client_id=? ORDER BY i.due_date DESC,i.id DESC`:`SELECT id FROM invoices ORDER BY due_date DESC,id DESC`;
  const ids=db.prepare(sql).all(...(filter?[Number(filter)]:[])); return ids.map(r=>getInvoice(r.id)).filter(Boolean);
}
function listTable(rows,showClient=true) { return `<div class="table-wrap"><table><thead><tr><th>Invoice</th>${showClient?'<th>Client</th>':''}<th>Due</th><th>Total</th><th>Status</th><th>Balance</th></tr></thead><tbody>${invoiceRows(rows,showClient)}</tbody></table></div>`; }
function numberField(name,label,value='',step='1',min='0') { return `<label>${label}<input name="${name}" type="number" min="${min}" step="${step}" value="${esc(value)}" required></label>`; }
function invoiceForm(action,user,record=null) {
  const isEdit=Boolean(record); const itemRows=isEdit?record.items:[];
  const items=[0,1,2].map(i=>itemRows[i]||{description:'',quantity:1,rate_inr:''});
  const clientOptions=db.prepare('SELECT id,company,name FROM clients ORDER BY company').all().map(c=>`<option value="${c.id}" ${record?.invoice.client_id===c.id?'selected':''}>${esc(c.company)} · ${esc(c.name)}</option>`).join('');
  return `<h1>${isEdit?'Edit invoice':'Create an invoice'}</h1><p class="lede">Enter the client and line items. Totals come from the saved items.</p><form class="form-card" method="post" action="${action}"><input type="hidden" name="csrf" value="${esc(user.csrf)}"><div class="form-grid"><label>Client<select name="client_id" required><option value="">Choose a client</option>${clientOptions}</select></label><label>Invoice number<input name="invoice_number" value="${esc(record?.invoice.invoice_number||'')}" placeholder="Leave blank to generate" maxlength="40"></label><label>Issue date<input name="issue_date" type="date" required value="${esc(record?.invoice.issue_date||today())}"></label><label>Due date<input name="due_date" type="date" required value="${esc(record?.invoice.due_date||today())}"></label></div><h2>Line items</h2>${items.map((it,i)=>`<div class="item-row"><label>Description<input name="description_${i+1}" value="${esc(it.description)}" maxlength="180" ${i===0?'required':''}></label>${numberField(`quantity_${i+1}`,'Qty',it.quantity,'0.01','0.01')}${numberField(`rate_${i+1}`,'Rate (INR)',it.rate_inr,'0.01','0')}</div>`).join('')}<label>Notes<textarea name="notes" rows="3" maxlength="1000">${esc(record?.invoice.notes||'')}</textarea></label><div class="actions"><button class="primary">${isEdit?'Save changes':'Save invoice'}</button><a class="button secondary" href="${isEdit?`/invoices/${record.invoice.id}`:'/invoices'}">Cancel</a></div></form>`;
}
function parseItems(body) {
  const items=[];
  for(let i=1;i<=3;i++){
    const description=String(body[`description_${i}`]||'').trim();
    const quantity=Number(body[`quantity_${i}`]);const rate=Number(body[`rate_${i}`]);
    if(!description){if(i===1)throw new Error('Add at least one line item.');continue;}
    if(!Number.isFinite(quantity)||quantity<=0||!Number.isFinite(rate)||rate<0)throw new Error('Each line needs a positive quantity and a rate of zero or more.');
    items.push({description,quantity,rate_inr:rate});
  }
  if(!items.length)throw new Error('Add at least one line item.'); return items;
}
function saveInvoice(body,id=null) {
  const clientId=Number(body.client_id); const client=db.prepare('SELECT id FROM clients WHERE id=?').get(clientId);
  if(!client)throw new Error('Choose a valid client.');
  const issue=String(body.issue_date||''),due=String(body.due_date||'');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(issue)||!/^\d{4}-\d{2}-\d{2}$/.test(due)||due<issue)throw new Error('Enter valid dates. The due date must be on or after the issue date.');
  const items=parseItems(body); const number=String(body.invoice_number||'').trim()||`INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
  const notes=String(body.notes||'').trim();
  db.exec('BEGIN');
  try {
    if(id){db.prepare('UPDATE invoices SET client_id=?,invoice_number=?,issue_date=?,due_date=?,notes=? WHERE id=?').run(clientId,number,issue,due,notes,id);db.prepare('DELETE FROM invoice_items WHERE invoice_id=?').run(id);}
    else id=Number(db.prepare('INSERT INTO invoices(client_id,invoice_number,issue_date,due_date,notes) VALUES(?,?,?,?,?)').run(clientId,number,issue,due,notes).lastInsertRowid);
    const insert=db.prepare('INSERT INTO invoice_items(invoice_id,description,quantity,rate_inr) VALUES(?,?,?,?)');
    for(const item of items)insert.run(id,item.description,item.quantity,item.rate_inr);
    db.exec('COMMIT');return id;
  } catch(error) { db.exec('ROLLBACK'); if(String(error.message).includes('UNIQUE'))throw new Error('That invoice number is already in use.'); throw error; }
}
function dashboard(user) {
  const rows=invoiceBundles(); const counts={paid:0,unpaid:0,overdue:0}; rows.forEach(r=>counts[r.status]++);
  const billed=rows.reduce((sum,row)=>sum+row.total,0),outstanding=rows.reduce((sum,row)=>sum+row.balance,0),collected=Math.max(0,billed-outstanding);
  const circumference=2*Math.PI*42;let offset=0;
  const segments=['paid','unpaid','overdue'].map((status,index)=>{const length=rows.length?circumference*counts[status]/rows.length:0;const color={paid:'#29a987',unpaid:'#e4a842',overdue:'#ef716c'}[status];const node=length?`<circle class="donut-segment" cx="56" cy="56" r="42" fill="none" stroke="${color}" stroke-width="13" stroke-dasharray="${length} ${circumference-length}" stroke-dashoffset="${-offset}"/>`:'';offset+=length;return node;}).join('');
  const months=new Map();rows.forEach(row=>{const month=String(row.invoice.issue_date).slice(0,7);months.set(month,(months.get(month)||0)+row.total);});
  const trend=[...months.entries()].sort(([a],[b])=>a.localeCompare(b)).slice(-6),maxTrend=Math.max(1,...trend.map(([,value])=>value));
  const trendBars=trend.map(([month,value])=>`<div class="bar-column" title="${esc(month)}: ${money(value)}"><span class="bar-value">${money(value)}</span><div class="bar-track"><span style="--bar-height:${Math.max(7,value/maxTrend*100)}%"></span></div><span class="bar-label">${esc(new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-IN',{month:'short',year:'2-digit'}))}</span></div>`).join('');
  return `<section class="dashboard-hero"><div><p class="eyebrow">YOUR WORKSPACE</p><h1>Good day, Arjun <span class="wave">✦</span></h1><p class="lede">Here’s your invoice activity at a glance.</p></div><a class="button primary" href="/invoices/new"><span class="button-plus">+</span> Create invoice</a></section><section class="stat-grid"><a class="stat stat-total" href="/invoices"><span class="stat-icon">↗</span><span class="stat-label">Total billed</span><strong>${money(billed)}</strong><small>${rows.length} invoices in your workspace</small></a><a class="stat" href="/invoices?status=unpaid"><span class="stat-icon stat-amber">◷</span><span class="stat-label">Awaiting payment</span><strong>${money(rows.filter(r=>r.status==='unpaid').reduce((sum,r)=>sum+r.balance,0))}</strong><small>${counts.unpaid} unpaid invoices</small></a><a class="stat" href="/invoices?status=overdue"><span class="stat-icon stat-rose">!</span><span class="stat-label">Overdue balance</span><strong>${money(rows.filter(r=>r.status==='overdue').reduce((sum,r)=>sum+r.balance,0))}</strong><small>${counts.overdue} need attention</small></a><a class="stat" href="/invoices?status=paid"><span class="stat-icon stat-green">✓</span><span class="stat-label">Collected</span><strong>${money(collected)}</strong><small>${counts.paid} paid invoices</small></a></section><section class="analytics-grid"><article class="chart-card"><div class="chart-heading"><div><p class="eyebrow">PAYMENT OVERVIEW</p><h2>Invoice status</h2></div><a href="/invoices">View all</a></div><div class="status-chart"><div class="donut-wrap"><svg class="donut" viewBox="0 0 112 112" role="img" aria-label="Invoice count by paid, unpaid and overdue status">${segments}<circle cx="56" cy="56" r="32" fill="#fff"/><text x="56" y="54" text-anchor="middle" class="donut-count">${rows.length}</text><text x="56" y="68" text-anchor="middle" class="donut-label">invoices</text></svg></div><div class="status-legend">${['paid','unpaid','overdue'].map(status=>`<a href="/invoices?status=${status}"><span class="legend-label"><i class="legend-dot ${status}"></i>${statusLabel(status)}</span><strong>${counts[status]}</strong></a>`).join('')}</div></div></article><article class="chart-card trend-card"><div class="chart-heading"><div><p class="eyebrow">INVOICE ACTIVITY</p><h2>Billed by month</h2></div><span class="chart-unit">INR</span></div><div class="bar-chart" role="img" aria-label="Invoice amounts by issue month">${trendBars||'<p class="empty">No monthly invoice data yet.</p>'}</div></article></section><section class="section-head"><div><p class="eyebrow">LATEST UPDATES</p><h2>Recent invoices</h2></div><a href="/invoices">All invoices <span aria-hidden="true">→</span></a></section>${listTable(rows.slice(0,8),true)}<p class="hint">An invoice becomes overdue after its due date when a balance remains. Record partial payments from its detail page.</p>`;
}
function invoiceList(user,url) {
  const status=url.searchParams.get('status')||''; const rows=invoiceBundles().filter(r=>!status||r.status===status);
  return `<div class="page-head"><div><p class="eyebrow">CONSULTANT WORKSPACE</p><h1>Invoices</h1><p class="lede">Create, review, edit and track invoice balances.</p></div><a class="button primary" href="/invoices/new">Create invoice</a></div><form class="filter" method="get"><label for="status">Payment status</label><select id="status" name="status"><option value="">All statuses</option>${['unpaid','overdue','paid'].map(s=>`<option value="${s}" ${status===s?'selected':''}>${statusLabel(s)}</option>`).join('')}</select><button class="secondary">Filter</button></form>${listTable(rows,true)}`;
}
function invoiceDetail(record,user,clientView=false) {
  const {invoice,client,items,payments,total,paid,balance,status}=record;
  const itemRows=items.map(i=>`<tr><td>${esc(i.description)}</td><td>${Number(i.quantity)}</td><td>${money(i.rate_inr)}</td><td>${money(i.quantity*i.rate_inr)}</td></tr>`).join('');
  const paymentRows=payments.length?`<div class="table-wrap"><table><thead><tr><th>Date</th><th>Amount</th><th>Method</th><th>Note</th></tr></thead><tbody>${payments.map(p=>`<tr><td>${esc(p.payment_date)}</td><td>${money(p.amount_inr)}</td><td>${esc(p.mode)}</td><td>${esc(p.note)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="hint">No payments recorded.</p>';
  const actions=clientView?`<div class="actions"><a class="button secondary" href="/invoices/${invoice.id}/pdf">Download PDF</a></div>`:`<div class="actions"><a class="button secondary" href="/invoices/${invoice.id}/edit">Edit invoice</a><a class="button secondary" href="/invoices/${invoice.id}/pdf">Download PDF</a><form method="post" action="/invoices/${invoice.id}/delete" onsubmit="return confirm('Delete this invoice?')"><input type="hidden" name="csrf" value="${esc(user.csrf)}"><button class="danger">Delete invoice</button></form></div>`;
  const paymentForm=clientView?'':`<form class="payment-form" method="post" action="/invoices/${invoice.id}/payments"><input type="hidden" name="csrf" value="${esc(user.csrf)}"><h3>Record a payment</h3><div class="form-grid"><label>Amount (INR)<input type="number" name="amount_inr" step="0.01" min="0.01" max="${Math.max(balance,0.01)}" required></label><label>Date<input type="date" name="payment_date" value="${today()}" required></label><label>Method<input name="mode" maxlength="60" value="Bank transfer"></label></div><label>Note<input name="note" maxlength="180"></label><button class="secondary">Add payment</button></form>`;
  return `<div class="page-head"><div><p class="eyebrow">${clientView?'CLIENT PORTAL':'INVOICE DETAIL'}</p><h1>${esc(invoice.invoice_number)}</h1><p class="lede">${esc(client.company)} · due ${esc(invoice.due_date)}</p></div><span class="pill large ${status}">${statusLabel(status)}</span></div>${actions}<section class="detail-grid"><div class="panel"><h2>Bill to</h2><p class="strong">${esc(client.name)}</p><p>${esc(client.company)}</p><p>${esc(client.email)}</p>${client.gstin?`<p>GSTIN ${esc(client.gstin)}</p>`:''}</div><div class="panel"><h2>Invoice dates</h2><p>Issued <strong>${esc(invoice.issue_date)}</strong></p><p>Due <strong>${esc(invoice.due_date)}</strong></p></div></section><section class="panel"><h2>Items</h2><div class="table-wrap"><table><thead><tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>${itemRows}</tbody></table></div><div class="totals"><p>Invoice total <strong>${money(total)}</strong></p><p>Payments recorded <strong>${money(paid)}</strong></p><p>Balance due <strong>${money(balance)}</strong></p></div>${invoice.notes?`<p class="hint">${esc(invoice.notes)}</p>`:''}</section><section class="panel"><h2>Payment history</h2>${paymentRows}</section>${paymentForm}`;
}
function loginPage(message='') {
  return layout('Sign in',null,`<section class="auth-layout"><div class="auth-story"><div class="auth-orbit orbit-one"></div><div class="auth-orbit orbit-two"></div><p class="eyebrow">A CLEARER WAY TO BILL</p><h1>Your invoice work,<br><span>all in one place.</span></h1><p>Stay on top of client invoices, payments, and the next thing that needs your attention.</p><div class="auth-points"><div><span>01</span> Create and download polished invoices</div><div><span>02</span> Track payment progress at a glance</div><div><span>03</span> Give clients a simple private portal</div></div><div class="auth-preview"><span class="preview-check">✓</span><div><strong>Payment recorded</strong><small>Your balance is up to date</small></div><span class="preview-amount">+ INR 12,500</span></div></div><form class="login-card" method="post" action="/login">${noticeHtml(message,'error')}<p class="eyebrow">WELCOME BACK</p><h2>Sign in to continue</h2><p class="auth-hint">Use your consultant or client account.</p><label>Email address<input type="email" name="email" autocomplete="username" placeholder="you@example.com" required></label><label>Password<input type="password" name="password" autocomplete="current-password" placeholder="Enter your password" required></label><button class="primary full" type="submit">Sign in <span aria-hidden="true">→</span></button><div class="demo-access"><span>Demo access</span><p><strong>Consultant</strong> consultant@arjun.demo</p><p><strong>Client</strong> northstar@example.test</p><small>Password: InvoiceDemo2026!</small></div></form></section>`);
}
function landingPage() {
  return `<section class="landing-hero"><div class="hero-copy"><div class="hero-badge"><span></span> INVOICE WORKSPACE FOR INDEPENDENT CONSULTANTS</div><h1>Make invoicing feel <span>easy again.</span></h1><p>One calm place to create invoices, keep payments clear, and let clients download what they need.</p><div class="hero-actions"><a class="button primary" href="/login">Open your workspace <span aria-hidden="true">→</span></a><a class="hero-text-link" href="#features">See how it works <span aria-hidden="true">↓</span></a></div><div class="hero-proof"><div class="avatar-stack"><span>A</span><span>N</span><span>+</span></div><span>Simple billing for a focused practice</span></div></div><div class="hero-art" aria-label="Invoice dashboard preview"><div class="art-glow"></div><div class="floating-card balance-card"><span class="tiny-label">TOTAL COLLECTED</span><strong>INR 84,500</strong><span class="trend-up">↑ Payment activity</span><div class="mini-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div><div class="floating-card invoice-card"><div class="invoice-card-top"><span class="mini-brand">A</span><span class="pill paid">Paid</span></div><small>INVOICE · INV-2026-001</small><strong>Northstar Advisory</strong><div class="invoice-line"><span>Strategy workshop</span><b>INR 28,000</b></div><div class="invoice-line muted-line"><span>Payment received</span><b>Thank you</b></div><div class="invoice-divider"></div><div class="invoice-total"><span>Balance due</span><strong>INR 0.00</strong></div></div><div class="floating-card activity-card"><span class="activity-icon">✓</span><div><strong>Payment recorded</strong><small>Everything is up to date</small></div></div></div></section><section class="landing-features" id="features"><div class="section-intro"><p class="eyebrow">BUILT FOR THE EVERYDAY FLOW</p><h2>Less chasing.<br><span>More clarity.</span></h2><p>Keep the full invoice journey in one simple workspace.</p></div><div class="feature-grid"><article class="feature-card"><span class="feature-icon icon-teal">↗</span><p class="feature-kicker">01 · CREATE</p><h3>Invoices ready to send</h3><p>Build a clear invoice from client details and line items, then download a polished PDF copy.</p></article><article class="feature-card"><span class="feature-icon icon-amber">◷</span><p class="feature-kicker">02 · TRACK</p><h3>Know what’s outstanding</h3><p>Record full or partial payments and see paid, unpaid, overdue, and remaining balances.</p></article><article class="feature-card"><span class="feature-icon icon-violet">◎</span><p class="feature-kicker">03 · SHARE</p><h3>A portal for each client</h3><p>Clients can sign in to view only their own invoices, payment details, and PDF downloads.</p></article></div></section><section class="landing-bottom"><div><p class="eyebrow">START WITH A CLEAR VIEW</p><h2>Your next invoice is easier from here.</h2></div><a class="button light-button" href="/login">Go to sign in <span aria-hidden="true">→</span></a></section>`;
}

const server=http.createServer(async(req,res)=>{
  try {
    const url=new URL(req.url,`http://${req.headers.host||'localhost'}`);
    if(req.method==='GET'&&url.pathname==='/health')return send(res,200,JSON.stringify({ok:true,service:'arjun-invoice-manager'}),'application/json; charset=utf-8');
    if(req.method==='GET'&&url.pathname==='/style.css')return send(res,200,fs.readFileSync(path.join(__dirname,'public','style.css')),'text/css; charset=utf-8',{'Cache-Control':'public,max-age=3600'});
    if(req.method==='GET'&&url.pathname==='/'){const user=userFor(req);if(user)return redirect(res,user.role==='consultant'?'/dashboard':'/portal');return send(res,200,layout('Welcome',null,landingPage()));}
    if(req.method==='GET'&&url.pathname==='/login'){const user=userFor(req);if(user)return redirect(res,user.role==='consultant'?'/dashboard':'/portal');return send(res,200,loginPage(url.searchParams.get('error')||''));}
    if(req.method==='POST'&&url.pathname==='/login'){
      if(loginLimited(req.socket.remoteAddress||'unknown'))return send(res,429,loginPage('Too many sign-in attempts. Wait a minute and try again.'));
      const body=await readBody(req);const email=String(body.email||'').trim().toLowerCase();const user=db.prepare('SELECT id,email,password_hash,role,client_id FROM users WHERE email=?').get(email);
      if(!user||!verifyPassword(String(body.password||''),user.password_hash))return send(res,401,loginPage('Email or password was not recognized.'));
      const s=newSession({id:user.id,email:user.email,role:user.role,client_id:user.client_id});
      return redirect(res,user.role==='consultant'?'/dashboard':'/portal',{'Set-Cookie':`sid=${s.id}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_MS/1000}${process.env.NODE_ENV==='production'?'; Secure':''}`});
    }
    if(req.method==='POST'&&url.pathname==='/logout'){
      const user=userFor(req);const body=await readBody(req);if(!user)return redirect(res,'/login');if(!verifyCsrf(user,body))return send(res,403,layout('Session expired',user,'<h1>Session expired</h1><p>Refresh and try again.</p>'));
      sessions.delete(user.sessionId);return redirect(res,'/login',{'Set-Cookie':'sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0'});
    }
    if(req.method==='GET'&&url.pathname==='/dashboard') {const user=requireUser(req,res,'consultant');if(!user)return;return send(res,200,layout('Overview',user,dashboard(user),noticeHtml(url.searchParams.get('ok')||'')));}
    if(req.method==='GET'&&url.pathname==='/invoices') {const user=requireUser(req,res,'consultant');if(!user)return;return send(res,200,layout('Invoices',user,invoiceList(user,url)));}
    if(req.method==='GET'&&url.pathname==='/clients') {const user=requireUser(req,res,'consultant');if(!user)return;const clients=db.prepare('SELECT c.*,COUNT(i.id) AS invoice_count FROM clients c LEFT JOIN invoices i ON i.client_id=c.id GROUP BY c.id ORDER BY c.company').all();const rows=clients.map(c=>`<tr><td>${esc(c.company)}</td><td>${esc(c.name)}</td><td>${esc(c.email)}</td><td>${c.invoice_count}</td></tr>`).join('');return send(res,200,layout('Clients',user,`<h1>Clients</h1><p class="lede">Client accounts used by the invoice portal.</p><div class="table-wrap"><table><thead><tr><th>Company</th><th>Contact</th><th>Email</th><th>Invoices</th></tr></thead><tbody>${rows}</tbody></table></div>`));}
    if(req.method==='GET'&&url.pathname==='/invoices/new') {const user=requireUser(req,res,'consultant');if(!user)return;return send(res,200,layout('Create invoice',user,invoiceForm('/invoices/create',user)));}
    if(req.method==='POST'&&url.pathname==='/invoices/create') {const user=requireUser(req,res,'consultant');if(!user)return;const body=await readBody(req);if(!verifyCsrf(user,body))return send(res,403,layout('Session expired',user,'<h1>Session expired</h1>'));try{const id=saveInvoice(body);return redirect(res,`/invoices/${id}`);}catch(e){return send(res,400,layout('Create invoice',user,noticeHtml(e.message,'error')+invoiceForm('/invoices/create',user)));}}
    if(req.method==='GET'&&url.pathname==='/portal') {const user=requireUser(req,res,'client');if(!user)return;const rows=invoiceBundles(String(user.client_id));return send(res,200,layout('Client portal',user,`<div class="page-head"><div><p class="eyebrow">CLIENT PORTAL</p><h1>Your invoices</h1><p class="lede">Review your invoice status and download a PDF copy.</p></div></div>${listTable(rows,false)}<p class="hint">Your sign-in only shows invoices assigned to your account.</p>`));}
    const detailMatch=url.pathname.match(/^\/invoices\/(\d+)(?:\/(edit|update|delete|payments|pdf))?$/);
    if(detailMatch) {
      const id=detailMatch[1],action=detailMatch[2]||''; const user=requireUser(req,res);if(!user)return;
      const record=getInvoice(id);if(!record)return send(res,404,layout('Not found',user,'<h1>Invoice not found</h1>'));
      if(user.role==='client'&&Number(user.client_id)!==Number(record.invoice.client_id))return send(res,404,layout('Not found',user,'<h1>Invoice not found</h1><p>This invoice is unavailable.</p>'));
      if(action==='pdf'&&req.method==='GET') {const data=renderInvoicePdf(record);return send(res,200,data,'application/pdf',{'Content-Disposition':`attachment; filename="${record.invoice.invoice_number}.pdf"`,'Cache-Control':'private, no-store'});}
      if(!action&&req.method==='GET')return send(res,200,layout(record.invoice.invoice_number,user,invoiceDetail(record,user,user.role==='client')));
      if(action==='edit'&&req.method==='GET'&&user.role==='consultant')return send(res,200,layout('Edit invoice',user,invoiceForm(`/invoices/${id}/update`,user,record)));
      if(action==='update'&&req.method==='POST'&&user.role==='consultant') {const body=await readBody(req);if(!verifyCsrf(user,body))return send(res,403,layout('Session expired',user,'<h1>Session expired</h1>'));try{saveInvoice(body,Number(id));return redirect(res,`/invoices/${id}?ok=Invoice%20updated`);}catch(e){return send(res,400,layout('Edit invoice',user,noticeHtml(e.message,'error')+invoiceForm(`/invoices/${id}/update`,user,record)));}}
      if(action==='delete'&&req.method==='POST'&&user.role==='consultant') {const body=await readBody(req);if(!verifyCsrf(user,body))return send(res,403,layout('Session expired',user,'<h1>Session expired</h1>'));db.prepare('DELETE FROM invoices WHERE id=?').run(Number(id));return redirect(res,'/invoices?status=');}
      if(action==='payments'&&req.method==='POST'&&user.role==='consultant') {const body=await readBody(req);if(!verifyCsrf(user,body))return send(res,403,layout('Session expired',user,'<h1>Session expired</h1>'));const amount=Number(body.amount_inr),date=String(body.payment_date||'');if(!validPayment(amount,record.balance,date))return send(res,400,layout('Invoice payment',user,noticeHtml('Enter a valid payment amount no greater than the balance due.','error')+invoiceDetail(record,user)));db.prepare('INSERT INTO payments(invoice_id,amount_inr,payment_date,mode,note) VALUES(?,?,?,?,?)').run(Number(id),amount,date,String(body.mode||'Bank transfer').slice(0,60),String(body.note||'').slice(0,180));return redirect(res,`/invoices/${id}?ok=Payment%20recorded`);}
      return send(res,403,layout('Not available',user,'<h1>This action is not available.</h1>'));
    }
    return send(res,404,layout('Not found',userFor(req),'<h1>Page not found</h1><p><a href="/">Return to sign in</a></p>'));
  } catch(error) { console.error(error);if(!res.headersSent)send(res,500,layout('Error',userFor(req),'<h1>Something went wrong</h1><p>Try again. If the problem continues, check the server log.</p>'));else res.end(); }
});

const port=Number(process.env.PORT||3000);
server.listen(port,'0.0.0.0',()=>console.log(`Arjun Invoice Manager listening on ${port}`));
