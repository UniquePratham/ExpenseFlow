-- Create approval steps table to define sequential approval workflow
CREATE TABLE IF NOT EXISTS approval_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  approval_rule_id UUID NOT NULL REFERENCES approval_rules(id) ON DELETE CASCADE,
  step_order INTEGER NOT NULL, -- Order of approval (1, 2, 3, etc.)
  approver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  approver_role VARCHAR(20), -- Optional: can specify role instead of specific user
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(approval_rule_id, step_order, approver_id)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_approval_steps_approval_rule_id ON approval_steps(approval_rule_id);
CREATE INDEX IF NOT EXISTS idx_approval_steps_approver_id ON approval_steps(approver_id);
