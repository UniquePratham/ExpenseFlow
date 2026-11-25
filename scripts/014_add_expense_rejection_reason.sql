-- 014_add_expense_rejection_reason.sql
--
-- The approve/reject endpoints write `rejection_reason` on the expenses row, but
-- the column was never created, so every approve and reject failed with
-- "column rejection_reason of relation expenses does not exist" (42703).
--
-- Idempotent so it is safe to re-run.

ALTER TABLE expenses
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- The approvals list filters on these, so index them.
CREATE INDEX IF NOT EXISTS idx_expenses_status ON expenses (status);
CREATE INDEX IF NOT EXISTS idx_approval_requests_approver_status
  ON approval_requests (approver_id, status);
