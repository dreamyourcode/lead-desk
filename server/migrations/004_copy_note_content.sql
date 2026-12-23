-- 003 had the WHERE condition inverted, so no note was copied
UPDATE notes SET content = body WHERE content IS NULL;