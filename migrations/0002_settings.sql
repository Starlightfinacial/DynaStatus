-- More ways to check a site, set in /admin/settings.
-- The HTTP status that means it's working. Null means any success.
ALTER TABLE services ADD COLUMN expected_status INTEGER CHECK (expected_status BETWEEN 200 AND 599);
-- Text that has to be in the response, or it counts as an outage. Empty means anything will do.
ALTER TABLE services ADD COLUMN must_contain TEXT NOT NULL DEFAULT '';
-- Whether its incidents send alert emails.
ALTER TABLE services ADD COLUMN alerts INTEGER NOT NULL DEFAULT 1;

-- What's been saved in /admin/settings. Anything missing comes from `vars` in wrangler.jsonc.
CREATE TABLE settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
