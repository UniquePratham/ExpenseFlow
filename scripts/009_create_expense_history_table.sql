-- Create expense history table for audit trail
CREATE TABLE IF NOT EXISTS expense_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id UUID NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action VARCHAR(50) NOT NULL, -- 'submitted', 'approved', 'rejected', 'cancelled', 'updated'
  old_status VARCHAR(20),
  new_status VARCHAR(20),
  comments TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_expense_history_expense_id ON expense_history(expense_id);
CREATE INDEX IF NOT EXISTS idx_expense_history_user_id ON expense_history(user_id);
CREATE INDEX IF NOT EXISTS idx_expense_history_created_at ON expense_history(created_at);
