-- Migration: Extend approval_rules table to match application logic
-- Adds amount/category based rule support and explicit priority + manager/admin flags

ALTER TABLE approval_rules
  ADD COLUMN IF NOT EXISTS priority INTEGER NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS min_amount DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS max_amount DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS category VARCHAR(100),
  ADD COLUMN IF NOT EXISTS requires_manager_approval BOOLEAN,
  ADD COLUMN IF NOT EXISTS requires_admin_approval BOOLEAN;

-- Backfill new boolean flags from legacy is_manager_approver if present
UPDATE approval_rules
SET requires_manager_approval = COALESCE(requires_manager_approval, COALESCE(is_manager_approver, true)),
    requires_admin_approval = COALESCE(requires_admin_approval, false)
WHERE requires_manager_approval IS NULL OR requires_admin_approval IS NULL;

-- Relax / broaden rule_type constraint to support both legacy & new styles
DO $$
BEGIN
  -- Attempt to drop existing check constraint if name matches default pattern
  BEGIN
    ALTER TABLE approval_rules DROP CONSTRAINT IF EXISTS approval_rules_rule_type_check;
  EXCEPTION WHEN others THEN NULL; END;
  -- Add new constraint allowing expanded set
  ALTER TABLE approval_rules
    ADD CONSTRAINT approval_rules_rule_type_check
    CHECK (rule_type IN ('amount_based','category_based','combined','sequential','percentage','specific_approver','hybrid'));
END $$;

-- Optional: ensure priority has an index for ordering
CREATE INDEX IF NOT EXISTS idx_approval_rules_priority ON approval_rules(priority);
