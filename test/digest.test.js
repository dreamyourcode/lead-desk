import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

process.env.TZ = 'UTC'; // behave like the Lambda server

test('a lead from 1 AM IST is in the next morning summary', async () => {
  const t = await startTestServer({ clock: () => new Date('2026-12-21T03:30:00.000Z') });
  t.db.exec("INSERT INTO leads (name, email, message, created_at) VALUES ('A', 'a@mail.example', 'Hi', '2026-12-19T19:30:00.000Z')");
  const res = await t.request('/api/internal/digest', { method: 'POST' });
  assert.equal(res.body.count, 1);
  await t.close();
});