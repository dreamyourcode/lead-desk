# Incidents

## Problem 1: Late-night leads missing from the daily summary

**How I found it:**
The report was that leads submitted late at night did not appear in the next morning's summary email. The missing leads were always from roughly 12:00 AM to 5:30 AM IST, while everything after 5:30 AM was present. A gap of exactly 5 hours 30 minutes is the offset between UTC and IST, so I suspected a timezone problem. It did not reproduce on my laptop because my machine is already in IST. I read `digestWindow` in `server/lib/digest.js` and compared how `start` and `end` were built. Then I forced the timezone to UTC in a test to behave like the production server, and the bug appeared.

**Root cause:**
In `digestWindow`, the two ends of the window were built differently:

- `end` was `new Date("<date>T23:59:59.999+05:30")`, with an explicit IST offset.
- `start` was `new Date("<date>T00:00:00")`, with no offset.

A date-time string without an offset is read in the server's local timezone. The code comment and the README both assume the server clock is IST, but AWS Lambda runs in UTC by default, whatever the region. So `start` meant 00:00 UTC, which is 5:30 AM IST. The window began 5.5 hours late, and every lead created between 12:00 AM and 5:30 AM IST was left out.

**Fix:**
I added the same `+05:30` offset to `start`, so both ends of the window are explicitly in IST and no longer depend on the server's timezone. This is a one-line change:

    const start = new Date(`${ymd}T00:00:00.000+05:30`);

I left the `ymd` calculation alone because it already finds yesterday's date in IST correctly.

**Test:**
I added a test in `test/digest.test.js` that sets `process.env.TZ = 'UTC'` so it behaves like the production server wherever it runs. It inserts a lead created at `2026-12-19T19:30:00.000Z` (1:00 AM IST on 20 Dec) and runs the digest with `now = 2026-12-21T03:30:00.000Z`, so the summary covers 20 Dec IST. It asserts that the digest date is `2026-12-20` and that the lead is counted.

- Before the fix: the test failed, because the window started at 00:00 UTC and the lead was before it.
- After the fix: the test passes.

**Files changed:**

- `server/lib/digest.js`
- `test/digest.test.js`

---

## Problem 2: "Leads today" counter drops to zero on the live site

**How I found it:**
The dashboard counter showed the right number on my laptop but dropped to zero in production. That pattern usually means the value lives in memory instead of the database. I searched `server/app.js` and found `leadsToday` and `counterDay` declared as plain variables inside `createApp`, incremented in `POST /api/leads` and returned by `GET /api/stats`. The README's production notes confirmed the setup: the API runs on Lambda, several copies run at the same time, and idle copies are frozen and shut down. On my laptop there is only one long-running process, so the bug never showed.

**Root cause:**
The counter was an in-memory variable, not derived from the stored leads. In production:

1. Each Lambda copy has its own counter, so a request can hit a copy that has seen few or none of today's leads.
2. When a copy is shut down and a new one starts, its counter starts again at 0, even though the leads are still saved in the database.
3. The day check used `toDateString()`, which uses the server's local timezone (UTC on Lambda, not IST), and it only ran when a new lead arrived.

**Fix:**
I removed `leadsToday`, `counterDay` and the code that updated them in `POST /api/leads`. `GET /api/stats` now counts today's leads from the database, using a day window built with explicit IST offsets (`T00:00:00.000+05:30` to `T23:59:59.999+05:30`), the same approach as Problem 1. Because the count comes from the leads table, every copy gives the same answer and a restart changes nothing.

I did not just guard against the zero. That would hide the symptom while the counter stayed wrong whenever the copy changed.

**Test:**
I added a test that creates an app, posts two leads, and then creates a second app on the same database to simulate a restarted or different Lambda copy. It calls `GET /api/stats` on the new app and expects `leadsToday` to be 2.

- Before the fix: the test failed, because the new app started its counter at 0.
- After the fix: the test passes.

**Files changed:**

- `server/app.js`
- the new test file (fill in its name, for example `test/stats.test.js`)

---

## Other things I noticed (not fixed)

These are outside the six reported problems, so I left them alone to keep the changes small.

- Login is only the `x-user-id` header, so anyone can send another user's id and act as them.
- `POST /api/internal/digest` has no authentication, so anyone who can reach it can trigger the summary email.

## Notes on how I worked

I started from a downloaded copy of the project and created this repository from it, so the first commit is the starting point of my own history.
