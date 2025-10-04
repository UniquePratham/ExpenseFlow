-- Create approval rules table to define approval workflows
CREATE TABLE IF NOT EXISTS approval_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  is_manager_approver BOOLEAN DEFAULT true, -- If true, employee's manager must approve first
  rule_type VARCHAR(20) NOT NULL CHECK (rule_type IN ('sequential', 'percentage', 'specific_approver', 'hybrid')),
  percentage_threshold INTEGER CHECK (percentage_threshold >= 0 AND percentage_threshold <= 100), -- For percentage rule
  specific_approver_id UUID REFERENCES users(id), -- For specific approver rule
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_approval_rules_company_id ON approval_rules(company_id);
