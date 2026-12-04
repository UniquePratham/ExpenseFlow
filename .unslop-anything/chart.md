# ExpenseFlow — standing context

## Platforms
Web app. Next.js 16 App Router, deployed on Vercel. Desktop-first, but receipt
submission is a phone workflow and must stay comfortable at 390px.

## Stack
Next.js 16.4.6 (Turbopack), React 19, Tailwind 4, Recharts 2.15.4, Radix UI,
Neon serverless Postgres, `next-themes`, tesseract.js (server-side OCR),
bcryptjs + jose auth.

## Top tasks
1. Submit a claim: attach a receipt, confirm what was read, submit.
2. See what is happening with my claims (employee).
3. Decide a pending claim (approver).
4. Configure who approves what (admin).

## Brand decisions
- Warm paper ground, deep green primary, clay warning. An editorial finance
  workspace, not a stock terminal and not a SaaS dashboard.
- Figures live in a ruled tally and rows. Never a grid of stat tiles.
- Status is a word plus a dot, never a coloured pill alone.
- Tabular numerals everywhere a figure can be compared.
- Every chart sets `isAnimationActive={false}`: a research figure is drawn at
  its final size on the first frame.
- Semantic tokens only. A component never names a colour directly.

## Accepted exceptions
- **`clickable-div` on the mobile drawer backdrop.** It is a presentation layer
  that closes the drawer on a click outside it; the drawer has its own labelled
  close button, so a keyboard user has a real control for the same action.
- **`reduced-motion` hits inside `components/ui/*`.** Those are vendored Radix
  primitives. The global `prefers-reduced-motion` block in `globals.css`
  collapses their durations, so the rule is satisfied at the token layer rather
  than in each file.

## Off limits
- The approval engine's matching semantics and priority order.
- The OCR parser and its confidence scoring.
- The database schema beyond additive, idempotent migrations.

## Visits
on
