import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('health check responds', async () => {
  const t = await startTestServer();
  const res = await t.request('/api/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { ok: true });
  await t.close();
});

test('enquiry form creates a lead and sends a thank-you email', async () => {
  const t = await startTestServer();
  const res = await t.request('/api/leads', {
    method: 'POST',
    body: { name: 'Test Person', email: 'test@mail.example', message: 'Hello' },
  });
  assert.equal(res.status, 201);
  assert.equal(t.db.prepare('SELECT COUNT(*) AS n FROM leads').get().n, 1);
  assert.equal(t.db.prepare('SELECT COUNT(*) AS n FROM outbox').get().n, 1);
  await t.close();
});

test('enquiry form rejects a missing email', async () => {
  const t = await startTestServer();
  const res = await t.request('/api/leads', { method: 'POST', body: { name: 'A', message: 'Hi' } });
  assert.equal(res.status, 400);
  await t.close();
});

test('admin can list leads', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 1, role: 'admin', team: 'sales' });
  await t.request('/api/leads', { method: 'POST', body: { name: 'A', email: 'a@mail.example', message: 'Hi' } });
  const res = await t.request('/api/leads', { userId: 1 });
  assert.equal(res.status, 200);
  assert.equal(res.body.length, 1);
  await t.close();
});



test('lead list uses a fixed number of queries, not one per lead', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 1, role: 'admin', team: 'sales' });

  const insertLead = t.db.prepare('INSERT INTO leads (name, email, message, owner_id) VALUES (?, ?, ?, 1)');
  for (let i = 0; i < 50; i++) insertLead.run(`Lead ${i}`, `lead${i}@mail.example`, 'Hi');
  t.db
    .prepare("INSERT INTO notes (lead_id, author_id, body, content) VALUES (1, 1, 'n', 'n')")
    .run();

  // Count every query the request prepares.
  let queries = 0;
  const originalPrepare = t.db.prepare.bind(t.db);
  t.db.prepare = (sql) => {
    queries += 1;
    return originalPrepare(sql);
  };

  const res = await t.request('/api/leads', { userId: 1 });
  t.db.prepare = originalPrepare;

  assert.equal(res.status, 200);
  assert.equal(res.body.length, 50);
  assert.equal(res.body.find((lead) => lead.id === 1).notes_count, 1);
  assert.ok(res.body[0].owner_name);
  assert.ok(queries <= 3, `expected at most 3 queries, got ${queries}`);
  await t.close();
});


test('a manager only sees leads from their own team', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 1, role: 'admin', team: 'sales' });
  addUser(t.db, { id: 2, role: 'manager', team: 'sales' });
  await t.request('/api/leads', { method: 'POST', body: { name: 'S', email: 's@mail.example', message: 'Hi', team: 'sales' } });
  await t.request('/api/leads', { method: 'POST', body: { name: 'A', email: 'a@mail.example', message: 'Hi', team: 'accounts' } });

  const managerList = await t.request('/api/leads', { userId: 2 });
  assert.equal(managerList.status, 200);
  assert.deepEqual(managerList.body.map((lead) => lead.team), ['sales']);

  const adminList = await t.request('/api/leads', { userId: 1 });
  assert.equal(adminList.body.length, 2);
  await t.close();
});

test('a user cannot open or add notes to another team lead', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 2, role: 'manager', team: 'sales' });
  const created = await t.request('/api/leads', {
    method: 'POST',
    body: { name: 'A', email: 'a@mail.example', message: 'Hi', team: 'accounts' },
  });
  const id = created.body.id;

  const read = await t.request(`/api/leads/${id}`, { userId: 2 });
  assert.equal(read.status, 404);

  const write = await t.request(`/api/leads/${id}/notes`, { method: 'POST', userId: 2, body: { text: 'hello' } });
  assert.equal(write.status, 404);
  await t.close();
});