import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { scryptSync, randomBytes } from 'node:crypto';

function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}
function dateOffset(offset) {
  const d = new Date(); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10);
}

export function openDatabase(filePath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'arjun.sqlite')) {
  if (filePath !== ':memory:') fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const db = new DatabaseSync(filePath);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('consultant','client')),
      client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      company TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      gstin TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
      invoice_number TEXT NOT NULL UNIQUE,
      issue_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CHECK (due_date >= issue_date)
    );
    CREATE TABLE IF NOT EXISTS invoice_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
      description TEXT NOT NULL,
      quantity REAL NOT NULL CHECK (quantity > 0),
      rate_inr REAL NOT NULL CHECK (rate_inr >= 0)
    );
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
      amount_inr REAL NOT NULL CHECK (amount_inr > 0),
      payment_date TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'Bank transfer',
      note TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS idx_invoices_client_due ON invoices(client_id, due_date);
    CREATE INDEX IF NOT EXISTS idx_payments_invoice ON payments(invoice_id);
  `);
  seedIfEmpty(db);
  return db;
}

function seedIfEmpty(db) {
  if (db.prepare('SELECT COUNT(*) AS n FROM users').get().n) return;
  const clients = [
    ['Northstar Advisory','Northstar Advisory','northstar@example.test',''],
    ['Blue Oak Partners','Blue Oak Partners','blueoak@example.test',''],
    ['Mira Consulting','Mira Consulting','mira@example.test',''],
  ];
  const insertClient = db.prepare('INSERT INTO clients(name,company,email,gstin) VALUES(?,?,?,?)');
  for (const c of clients) insertClient.run(...c);
  const adminHash = hashPassword(process.env.DEMO_PASSWORD || 'InvoiceDemo2026!');
  db.prepare('INSERT INTO users(email,password_hash,role) VALUES(?,?,?)').run('consultant@arjun.demo',adminHash,'consultant');
  const clientHash = hashPassword(process.env.DEMO_PASSWORD || 'InvoiceDemo2026!');
  for (let i=0;i<clients.length;i++) db.prepare('INSERT INTO users(email,password_hash,role,client_id) VALUES(?,?,?,?)').run(clients[i][2],clientHash,'client',i+1);
  const insertInvoice = db.prepare('INSERT INTO invoices(client_id,invoice_number,issue_date,due_date,notes) VALUES(?,?,?,?,?)');
  const insertItem = db.prepare('INSERT INTO invoice_items(invoice_id,description,quantity,rate_inr) VALUES(?,?,?,?)');
  const insertPayment = db.prepare('INSERT INTO payments(invoice_id,amount_inr,payment_date,mode,note) VALUES(?,?,?,?,?)');
  const samples = [
    [1,-12,2,[['Management advisory',2,15000]]],
    [2,-10,4,[['Operations review',1,24000],['Workshop preparation',2,7000]]],
    [3,-8,5,[['Consulting session',3,9000]]],
    [1,-6,10,[['Monthly retainer',1,42000]]],
    [2,-4,14,[['Market assessment',1,36000]]],
    [3,-2,2,[['Strategy workshop',2,12500]]],
    [1,0,12,[['Project planning',1,28000]]],
    [2,2,16,[['Advisory support',2,11000]]],
  ];
  samples.forEach((row,i)=>{
    const [clientId,issueOffset,dueOffset,items]=row;
    const issue=dateOffset(issueOffset), due=dateOffset(dueOffset);
    const result=insertInvoice.run(clientId,`INV-${new Date().getFullYear()}-${String(i+1).padStart(4,'0')}`,issue,due,'Synthetic demo invoice');
    for(const item of items) insertItem.run(Number(result.lastInsertRowid),...item);
    if(i===2) insertPayment.run(Number(result.lastInsertRowid),27000,dateOffset(-1),'Bank transfer','Paid in full');
    if(i===3) insertPayment.run(Number(result.lastInsertRowid),20000,dateOffset(-1),'Bank transfer','Part payment');
  });
}

export function verifyPassword(password, stored) {
  const [salt, expected] = String(stored || '').split(':');
  if (!salt || !expected) return false;
  const actual = scryptSync(password, salt, 64).toString('hex');
  return actual.length === expected.length && Buffer.from(actual,'hex').equals(Buffer.from(expected,'hex'));
}

