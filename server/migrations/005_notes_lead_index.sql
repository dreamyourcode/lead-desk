-- notes are looked up by lead_id for every lead in the list
CREATE INDEX IF NOT EXISTS idx_notes_lead_id ON notes(lead_id);