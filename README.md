# 💸 Expense Management System

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Build](https://img.shields.io/badge/build-passing-brightgreen)
![Contributions](https://img.shields.io/badge/contributions-welcome-orange)

A modern **Expense Management System** that streamlines reimbursement workflows with multi-level approvals, conditional rules, and OCR-powered receipt scanning. Designed to eliminate manual errors, improve transparency, and speed up the approval process.

---

## 🚀 Features

### 🔐 Authentication & User Management

- Auto-create **Company + Admin** on first signup (currency set by country).
- Role-based access: **Admin**, **Manager**, **Employee**.
- Admin can create/manage users, assign roles, and define reporting relationships.

### 📤 Expense Submission (Employee Role)

- Submit expense claims with amount, category, description, and date.
- Multi-currency support (different from company’s default).
- Track expense history (approved/rejected).

### ✅ Approval Workflow (Manager/Admin Role)

- Multi-step approvals with configurable sequence.
  - Example: Manager → Finance → Director.
- Managers can view, approve, or reject with comments.
- Expenses move forward only after current approver acts.

### ⚖️ Conditional Approval Flows

- **Percentage rule**: e.g., 60% of approvers must approve.
- **Specific approver rule**: e.g., CFO approval auto-approves.
- **Hybrid rule**: Combine multiple conditions.

### 👨‍💼 Role Permissions

- **Admin**: Manage company, users, rules, view/override expenses.
- **Manager**: Approve/reject expenses, view team history, escalate.
- **Employee**: Submit expenses, view their own claims.

### 🧾 OCR for Receipts

- Upload a receipt → OCR auto-extracts:
  - Amount (the grand total, not a line item or the subtotal)
  - Date
  - Merchant
  - Currency
  - Expense category (e.g. Meals, Travel, Software)
- Runs **entirely on the server** with [tesseract.js](https://tesseract.js.org/) — no API key, no cloud OCR bill.
- Returns a confidence score plus the raw text it read, so a misread digit is visible and correctable instead of silently trusted.
- A scan never overwrites a field you have already typed.

### 🌍 API Integrations

- Country & currency data: bundled in `lib/countries.ts` (the old `restcountries.com/v3.1` endpoint is deprecated and returns `{success:false}`)
- Currency conversion: [open.er-api.com](https://open.er-api.com) with a cached fallback table, so a submission never fails because the rate API is down

---

## 🖼️ Screenshots

### 🔑 Authentication & Dashboard

![Auth Screenshot](/screenshots/auth.png)

### 🧾 Submit Expense

![Expense Submission](/screenshots/submit-expense.png)

### ✅ Approval Workflow

![Approval Workflow](/screenshots/approval.png)

### 📊 Admin Panel

![Admin Panel](/screenshots/admin.png)

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router, React 19, TypeScript)
- **UI**: Tailwind CSS 4 + shadcn/ui (Radix primitives)
- **Database**: PostgreSQL (Neon serverless driver)
- **Auth**: JWT sessions in httpOnly cookies (`jose` + `bcryptjs`)
- **OCR**: tesseract.js (WASM, runs in the serverless function)
- **Storage**: Vercel Blob for receipt images
- **Charts**: Recharts

---

## 📌 Mockup

📖 [View Excalidraw Mockup](https://link.excalidraw.com/l/65VNwvy7c4X/4WSLZDTrhkA)

---

## ⚙️ Setup

```bash
# Clone the repo
git clone https://github.com/UniquePratham/ExpenseFlow.git
cd ExpenseFlow

# Install dependencies
npm install

# Setup environment
cp .env.example .env.local   # add DATABASE_URL, JWT_SECRET, BLOB_READ_WRITE_TOKEN

# Apply the schema (in order)
psql "$DATABASE_URL" -f scripts/001_create_companies_table.sql
# ... through 014_add_expense_rejection_reason.sql

# Run the project
npm run dev
```

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | Neon/Postgres connection string |
| `JWT_SECRET` | yes | 64+ char random string for session signing |
| `BLOB_READ_WRITE_TOKEN` | yes | Vercel Blob token for receipt uploads |

No OCR key is needed — tesseract.js runs locally in the function.

---

## 🧪 Verified flows

Every flow below was exercised end to end in a browser against a real database:

| Flow | Result |
|---|---|
| Signup → onboarding → dashboard | Company + admin created, currency set from country |
| Receipt upload → OCR scan | Merchant, total, date, currency and category extracted at 100% confidence |
| Submit expense | Receipt uploaded to Blob, expense created, approval request raised |
| Approve | Expense moves Pending → Approved |
| Reject | Expense moves Pending → Rejected with the reason stored |
