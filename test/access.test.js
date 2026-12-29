import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import net from 'node:net';

async function freePort() {
  const probe = net.createServer();
  await new Promise((resolve, reject) => probe.once('error', reject).listen(0, '127.0.0.1', resolve));
  const { port } = probe.address();
  await new Promise(resolve => probe.close(resolve));
  return port;
}

test('client sessions can download only their own invoice PDFs and cannot manage invoices', async t => {
  const dir = mkdtempSync(path.join(tmpdir(), 'arjun-access-'));
  const port = await freePort();
  const origin = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ['server.js'], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(port), DB_PATH: path.join(dir, 'test.sqlite'), NODE_ENV: 'test' },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  t.after(async () => {
    child.kill();
    if (child.exitCode === null) await new Promise(resolve => child.once('exit', resolve));
    rmSync(dir, { recursive: true, force: true });
  });

  let ready = false;
  for (let i = 0; i < 80; i++) {
    if (child.exitCode !== null) throw new Error(`server exited with code ${child.exitCode}`);
    try {
      const response = await fetch(`${origin}/health`);
      if (response.ok) { ready = true; break; }
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  assert.equal(ready, true, 'server should become ready');

  const login = await fetch(`${origin}/login`, {
    method: 'POST',
    redirect: 'manual',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ email: 'northstar@example.test', password: 'InvoiceDemo2026!' }),
  });
  assert.equal(login.status, 303);
  const cookie = login.headers.get('set-cookie')?.split(';', 1)[0];
  assert.ok(cookie, 'client login should create a session cookie');

  const ownPage = await fetch(`${origin}/invoices/7`, { headers: { cookie } });
  assert.equal(ownPage.status, 200);
  const ownHtml = await ownPage.text();
  assert.match(ownHtml, /Download PDF/);
  assert.doesNotMatch(ownHtml, /Edit invoice|Delete invoice|Record a payment/);
  const ownPdf = await fetch(`${origin}/invoices/7/pdf`, { headers: { cookie } });
  assert.equal(ownPdf.status, 200);
  assert.match(ownPdf.headers.get('content-type') || '', /application\/pdf/);

  const signedOutPdf = await fetch(`${origin}/invoices/7/pdf`, { redirect: 'manual' });
  assert.equal(signedOutPdf.status, 303);
  assert.equal(signedOutPdf.headers.get('location'), '/login');
  assert.equal((await fetch(`${origin}/invoices/7/edit`, { headers: { cookie } })).status, 403);
  assert.equal((await fetch(`${origin}/invoices/7/payments`, { method: 'POST', headers: { cookie } })).status, 403);

  for (const url of ['/invoices/8', '/invoices/8/pdf']) {
    const response = await fetch(`${origin}${url}`, { headers: { cookie } });
    assert.equal(response.status, 404, `client must not access ${url}`);
  }
});
