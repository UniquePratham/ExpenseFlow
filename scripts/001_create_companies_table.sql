-- Create companies table to store organization information
CREATE TABLE IF NOT EXISTS companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  currency_code VARCHAR(3) NOT NULL, -- ISO 4217 currency code (USD, EUR, INR, etc.)
  country_code VARCHAR(2) NOT NULL, -- ISO 3166-1 alpha-2 country code
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_companies_created_at ON companies(created_at);
