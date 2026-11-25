// lib/ocr.ts
//
// Receipt text extraction with no API key and no external service.
//
// The previous implementation called `generateText({ model: "openai/gpt-4o-mini" })`
// from the Vercel AI SDK. That string form resolves through the AI Gateway,
// which needs a key that was never configured, so the request hung until the
// function timed out and the UI sat on "Scanning..." forever.
//
// This module does the work locally instead:
//   1. tesseract.js runs OCR on the uploaded image (WASM, no key, no network
//      beyond the one-time language data fetch).
//   2. A parser turns the raw text into amount / date / merchant / category.
//
// The parser is deliberately heuristic and always returns a confidence score so
// the UI can show what was found and let the user correct it.

import { createWorker } from "tesseract.js"
import { createRequire } from "node:module"
import { pathToFileURL } from "node:url"

const require = createRequire(import.meta.url)

export interface ReceiptFields {
  description: string | null
  amount: number | null
  date: string | null
  category: string | null
  merchant: string | null
  currency: string | null
  confidence: number
  rawText: string
}

// ---------------------------------------------------------------------------
// OCR
// ---------------------------------------------------------------------------
let workerPromise: Promise<Awaited<ReturnType<typeof createWorker>>> | null = null

// A worker costs ~1s to boot, so it is reused across requests in the same
// lambda instance.
//
// Next bundles server code, which rewrites tesseract's internal worker path to
// a virtual root (`C:\ROOT\node_modules\...`) that does not exist, so the
// worker fails to spawn. Pointing workerPath at the real file on disk fixes it.
// tesseract passes this straight to `fs`, so it must be a file URL on Windows.
function workerPath(): string | undefined {
  try {
    const resolved = require.resolve("tesseract.js/src/worker-script/node/index.js")
    return pathToFileURL(resolved).href
  } catch {
    return undefined
  }
}
async function getWorker() {
  if (!workerPromise) {
    const path = workerPath()
    workerPromise = createWorker("eng", 1, {
      // Keep tesseract quiet; it logs progress to stdout otherwise.
      logger: () => {},
      ...(path ? { workerPath: path } : {}),
    })
  }
  return workerPromise
}

export async function extractText(image: Buffer): Promise<string> {
  const worker = await getWorker()
  const { data } = await worker.recognize(image)
  return data.text || ""
}

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

// Currency symbols and codes that appear on receipts.
const CURRENCY_HINTS: Array<[RegExp, string]> = [
  [/\bINR\b|₹|\bRs\.?\b/i, "INR"],
  [/\bUSD\b|\$/, "USD"],
  [/\bEUR\b|€/, "EUR"],
  [/\bGBP\b|£/, "GBP"],
  [/\bJPY\b|¥/, "JPY"],
  [/\bCAD\b/, "CAD"],
  [/\bAUD\b/, "AUD"],
]

// Words that mark a line as the grand total rather than a line item.
const TOTAL_WORDS = /\b(grand\s*total|total\s*amount|amount\s*due|total|balance\s*due|net\s*payable)\b/i
// Words that mark a line as something other than the total.
const NON_TOTAL_WORDS = /\b(sub\s*-?\s*total|subtotal|cgst|sgst|igst|gst|vat|tax|discount|tip|change|cash|round\s*off)\b/i

const CATEGORY_RULES: Array<[RegExp, string]> = [
  [/\b(cafe|restaurant|coffee|dosa|pizza|burger|biryani|meal|lunch|dinner|breakfast|bakery|food|kitchen|bar|pub|hotel\s*restaurant)\b/i, "meals"],
  [/\b(taxi|uber|ola|cab|flight|airline|airways|train|railway|irctc|bus|metro|fuel|petrol|diesel|parking|toll|travel|boarding)\b/i, "travel"],
  [/\b(software|subscription|licen[cs]e|saas|cloud|hosting|domain|aws|azure|github|figma|adobe|notion|slack)\b/i, "software"],
  [/\b(laptop|monitor|keyboard|mouse|printer|headphone|charger|cable|hardware|equipment|device)\b/i, "equipment"],
  [/\b(pen|paper|notebook|stationery|stapler|folder|office\s*supplies|envelope|toner|cartridge)\b/i, "office_supplies"],
  [/\b(course|training|workshop|seminar|conference|certification|tuition|udemy|coursera)\b/i, "training"],
]

function parseAmountFromLine(line: string): number | null {
  // Match the last money-looking number on the line, so "2 x 180.00  360.00"
  // yields 360.00 rather than 2.
  const matches = [
    ...line.matchAll(/(?:[₹$€£¥]\s*)?(\d{1,3}(?:[,\s]\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/g),
  ]
  if (!matches.length) return null

  for (let i = matches.length - 1; i >= 0; i -= 1) {
    const raw = matches[i][1].replace(/[,\s]/g, "")
    const value = Number.parseFloat(raw)
    // Ignore quantities, percentages and years.
    if (!Number.isFinite(value) || value <= 0) continue
    if (value > 100000) continue
    if (/^\d{4}$/.test(raw) && value >= 1990 && value <= 2100) continue
    return value
  }
  return null
}

function parseDate(text: string): string | null {
  const patterns: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
    // 2026-11-24
    [/\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/, (m) => `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`],
    // 24/11/2026 or 24-11-2026
    [/\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2})\b/, (m) => `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`],
    // 24 Nov 2026 / 24 November 2026
    [
      /\b(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(20\d{2})\b/i,
      (m) => {
        const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]
        const mm = String(months.indexOf(m[2].toLowerCase().slice(0, 3)) + 1).padStart(2, "0")
        return `${m[3]}-${mm}-${m[1].padStart(2, "0")}`
      },
    ],
  ]

  for (const [re, build] of patterns) {
    const m = text.match(re)
    if (!m) continue
    const iso = build(m)
    const d = new Date(`${iso}T00:00:00Z`)
    if (Number.isNaN(d.getTime())) continue
    // Reject dates far outside a plausible receipt window.
    const year = d.getUTCFullYear()
    if (year < 2000 || year > new Date().getFullYear() + 1) continue
    return iso
  }
  return null
}

function parseCurrency(text: string): string | null {
  for (const [re, code] of CURRENCY_HINTS) {
    if (re.test(text)) return code
  }
  return null
}

function parseMerchant(lines: string[]): string | null {
  // The merchant is almost always in the first few lines, before any totals.
  for (const line of lines.slice(0, 6)) {
    const clean = line.replace(/[^\w\s&'.-]/g, " ").replace(/\s+/g, " ").trim()
    if (clean.length < 3 || clean.length > 60) continue
    if (/^\d+$/.test(clean)) continue
    if (/\b(gstin|gst|vat|tin|tax\s*id|invoice|bill\s*no|receipt|date|tel|phone|www\.|http)\b/i.test(clean)) continue
    // Needs at least two letters in a row to be a name.
    if (!/[a-z]{2,}/i.test(clean)) continue
    return clean
  }
  return null
}

function parseCategory(text: string): string | null {
  for (const [re, slug] of CATEGORY_RULES) {
    if (re.test(text)) return slug
  }
  return null
}

function parseTotal(lines: string[]): number | null {
  // Prefer an explicit total line. Walk from the bottom, because receipts put
  // the grand total last.
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const line = lines[i]
    if (!TOTAL_WORDS.test(line)) continue
    if (NON_TOTAL_WORDS.test(line)) continue
    const value = parseAmountFromLine(line)
    if (value !== null) return value
    // The amount may sit on the next line.
    if (i + 1 < lines.length) {
      const next = parseAmountFromLine(lines[i + 1])
      if (next !== null) return next
    }
  }

  // Fall back to the largest amount on the page, which is usually the total.
  const amounts = lines
    .map((l) => (NON_TOTAL_WORDS.test(l) ? null : parseAmountFromLine(l)))
    .filter((v): v is number => v !== null)
  if (!amounts.length) return null
  return Math.max(...amounts)
}

export function parseReceipt(rawText: string): ReceiptFields {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)

  const joined = lines.join("\n")
  const merchant = parseMerchant(lines)
  const amount = parseTotal(lines)
  const date = parseDate(joined)
  const currency = parseCurrency(joined)
  const category = parseCategory(joined)

  // A short description built from what was actually found, so the field is
  // useful even when the merchant name is missing.
  const descriptionParts: string[] = []
  if (merchant) descriptionParts.push(merchant)
  if (category) {
    const label = category.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    descriptionParts.push(label)
  }
  const description = descriptionParts.length ? descriptionParts.join(" — ") : null

  // Confidence reflects how many of the four key fields were found.
  const found = [amount, date, merchant, category].filter((v) => v !== null && v !== undefined).length
  const confidence = Math.round((found / 4) * 100)

  return {
    description,
    amount,
    date,
    category,
    merchant,
    currency,
    confidence,
    rawText,
  }
}
