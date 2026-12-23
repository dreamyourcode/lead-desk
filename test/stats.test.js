import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
import { startTestServer } from './helpers.js';

test('leads today survives a new copy of the API', async () => {
  const t = await startTestServer();
  await t.request('/api/leads', { method: 'POST', body: { name: 'A', email: 'a@mail.example', message: 'Hi' } });

  const server = createApp({ db: t.db }).listen(0);
  const res = await fetch(`http://127.0.0.1:${server.address().port}/api/stats`);
  assert.equal((await res.json()).leadsToday, 1);

  server.close();
  await t.close();
});