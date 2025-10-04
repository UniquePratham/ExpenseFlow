-- Migration: Make company_id nullable for pre-onboarding user creation
-- And ensure password_hash column exists

ALTER TABLE users
  ALTER COLUMN company_id DROP NOT NULL;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- Optional: backfill or set defaults if needed
-- UPDATE users SET company_id = NULL WHERE company_id IS NULL;

-- Verify
-- \d users;