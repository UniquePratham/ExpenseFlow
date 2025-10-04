-- Create expense categories table
CREATE TABLE IF NOT EXISTS expense_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(company_id, name)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_expense_categories_company_id ON expense_categories(company_id);

-- Insert default categories
INSERT INTO expense_categories (company_id, name, description) 
SELECT id, 'Travel', 'Travel expenses including flights, hotels, and transportation'
FROM companies
ON CONFLICT (company_id, name) DO NOTHING;

INSERT INTO expense_categories (company_id, name, description) 
SELECT id, 'Meals & Entertainment', 'Business meals and client entertainment'
FROM companies
ON CONFLICT (company_id, name) DO NOTHING;

INSERT INTO expense_categories (company_id, name, description) 
SELECT id, 'Office Supplies', 'Office equipment and supplies'
FROM companies
ON CONFLICT (company_id, name) DO NOTHING;

INSERT INTO expense_categories (company_id, name, description) 
SELECT id, 'Software & Subscriptions', 'Software licenses and subscriptions'
FROM companies
ON CONFLICT (company_id, name) DO NOTHING;

INSERT INTO expense_categories (company_id, name, description) 
SELECT id, 'Other', 'Other business expenses'
FROM companies
ON CONFLICT (company_id, name) DO NOTHING;
