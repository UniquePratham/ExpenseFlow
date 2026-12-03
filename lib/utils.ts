import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/**
 * Format a date as `03 Dec`.
 *
 * `toLocaleDateString(undefined, ...)` resolves against the runtime's locale,
 * which differs between the Node server and the browser. That mismatch is a
 * hydration error, so the format is fixed here instead of delegated.
 */
export function shortDate(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  const day = String(date.getUTCDate()).padStart(2, "0")
  return `${day} ${MONTHS[date.getUTCMonth()]}`
}

/** Format an amount with grouped thousands and two decimals, locale-independent. */
export function money(value: string | number | null | undefined) {
  const amount = Number.parseFloat(String(value ?? 0))
  if (!Number.isFinite(amount)) return "0.00"
  const [whole, fraction] = Math.abs(amount).toFixed(2).split(".")
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  return `${amount < 0 ? "-" : ""}${grouped}.${fraction}`
}
