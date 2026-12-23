-- keep every lead, but leave submission_id only on the first copy
UPDATE leads SET submission_id = NULL
WHERE id NOT IN (SELECT MIN(id) FROM leads WHERE submission_id IS NOT NULL GROUP BY submission_id);

CREATE UNIQUE INDEX idx_leads_submission_id ON leads(submission_id);