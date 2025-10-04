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
  - Amount
  - Date
  - Description
  - Expense type (e.g., Restaurant, Travel, etc.)

### 🌍 API Integrations

- Country & currency data: [`restcountries`](https://restcountries.com/v3.1/all?fields=name,currencies)
- Currency conversion: [`exchangerate-api`](https://api.exchangerate-api.com/v4/latest/{BASE_CURRENCY})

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

- **Frontend**: React / Next.js (recommended)
- **Backend**: Node.js + Express
- **Database**: PostgreSQL / MongoDB
- **OCR**: Tesseract.js / Cloud Vision API
- **APIs**: RestCountries, ExchangeRate-API

---

## 📌 Mockup

📖 [View Excalidraw Mockup](https://link.excalidraw.com/l/65VNwvy7c4X/4WSLZDTrhkA)

---

## ⚙️ Setup

```bash
# Clone the repo
git clone https://github.com/your-username/expense-management.git
cd expense-management

# Install dependencies
npm install

# Setup environment
cp .env.example .env   # Add DB + API keys here

# Run the project
npm run dev
```
