ALTER TABLE key_results ADD COLUMN tag TEXT CHECK (tag IN ('committed', 'stretch'));
ALTER TABLE objectives ADD COLUMN risk_reason TEXT;
