import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('sending the same enquiry twice creates one lead and one email', async () => {
  const t = await startTestServer();
  const body = { name: 'A', email: 'a@mail.example', message: 'Hi', submission_id: 'abc' };
  const send = () => t.request('/api/leads', { method: 'POST', body });

  await Promise.all([send(), send()]);

  assert.equal(t.db.prepare('SELECT COUNT(*) AS n FROM leads').get().n, 1);
  assert.equal(t.db.prepare('SELECT COUNT(*) AS n FROM outbox').get().n, 1);
  await t.close();
});