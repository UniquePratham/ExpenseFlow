"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { StatusMark } from "@/components/status-mark"
import { ArrowDown, ArrowUp, Eye, Search } from "lucide-react"

interface Expense {
  id: string
  description: string
  amount: string
  currency_code: string
  amount_in_company_currency: string
  category: string
  status: string
  expense_date: string
  receipt_url: string | null
  notes: string | null
  rejection_reason: string | null
  created_at: string
}

type SortKey = "date" | "amount" | "description"

/**
 * The expense list.
 *
 * Every control here changes the rows: search, status, category, and a sort on
 * date, amount or description. A filter that does not filter is worse than no
 * filter, so the count is derived from the same array the rows come from.
 */
export function ExpensesList({
  expenses,
  currencyCode,
}: {
  expenses: Expense[]
  currencyCode: string
}) {
  const [selected, setSelected] = useState<Expense | null>(null)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("all")
  const [category, setCategory] = useState("all")
  const [sort, setSort] = useState<SortKey>("date")
  const [ascending, setAscending] = useState(false)

  const categories = useMemo(
    () =>
      Array.from(
        new Set(expenses.map((e) => (e.category || "uncategorised").toLowerCase())),
      ).sort(),
    [expenses],
  )

  const rows = useMemo(() => {
    let list = expenses

    if (query.trim()) {
      const needle = query.trim().toLowerCase()
      list = list.filter(
        (e) =>
          e.description.toLowerCase().includes(needle) ||
          (e.category || "").toLowerCase().includes(needle),
      )
    }
    if (status !== "all") list = list.filter((e) => e.status === status)
    if (category !== "all") {
      list = list.filter((e) => (e.category || "uncategorised").toLowerCase() === category)
    }

    const sorted = [...list].sort((a, b) => {
      if (sort === "amount") {
        return (
          Number.parseFloat(a.amount_in_company_currency) -
          Number.parseFloat(b.amount_in_company_currency)
        )
      }
      if (sort === "description") return a.description.localeCompare(b.description)
      return new Date(a.expense_date).getTime() - new Date(b.expense_date).getTime()
    })

    return ascending ? sorted : sorted.reverse()
  }, [expenses, query, status, category, sort, ascending])

  const money = (value: string) =>
    Number.parseFloat(value || "0").toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  const toggleSort = (key: SortKey) => {
    if (sort === key) setAscending((v) => !v)
    else {
      setSort(key)
      setAscending(false)
    }
  }

  const SortButton = ({ label, sortKey }: { label: string; sortKey: SortKey }) => (
    <button
      type="button"
      onClick={() => toggleSort(sortKey)}
      className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
    >
      {label}
      {sort === sortKey ? (
        ascending ? (
          <ArrowUp className="size-3" />
        ) : (
          <ArrowDown className="size-3" />
        )
      ) : null}
    </button>
  )

  return (
    <>
      <div className="flex flex-wrap items-end gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search description or category"
            className="pl-8"
            aria-label="Search expenses"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[140px]" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-[160px]" aria-label="Filter by category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((name) => (
              <SelectItem key={name} value={name} className="capitalize">
                {name.replace(/_/g, " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        {rows.length} of {expenses.length} claims
      </p>

      {rows.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed px-6 py-12 text-center">
          <p className="text-sm font-medium">
            {expenses.length === 0 ? "No claims yet" : "No claims match these filters"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {expenses.length === 0
              ? "Submit an expense and it will appear here."
              : "Clear the search or pick a different status."}
          </p>
          {expenses.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setQuery("")
                setStatus("all")
                setCategory("all")
              }}
            >
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className="rows mt-2">
          <div className="row row-head grid-cols-[1.6fr_1fr_0.9fr_0.9fr_0.5fr]">
            <SortButton label="Description" sortKey="description" />
            <span>Category</span>
            <SortButton label="Date" sortKey="date" />
            <div className="text-right">
              <SortButton label="Amount" sortKey="amount" />
            </div>
            <span />
          </div>

          {rows.map((expense) => (
            <div key={expense.id} className="row grid-cols-[1.6fr_1fr_0.9fr_0.9fr_0.5fr]">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{expense.description}</div>
                <div className="mt-0.5">
                  <StatusMark status={expense.status} />
                </div>
              </div>
              <span className="truncate text-sm capitalize text-muted-foreground">
                {(expense.category || "uncategorised").replace(/_/g, " ")}
              </span>
              <span className="text-sm text-muted-foreground">
                {new Date(expense.expense_date).toLocaleDateString(undefined, {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
              <span className="money text-right text-sm font-medium">
                <span className="money-unit">{expense.currency_code} </span>
                {money(expense.amount)}
                {expense.currency_code !== currencyCode && (
                  <span className="ml-1 block text-xs font-normal text-muted-foreground">
                    {currencyCode} {money(expense.amount_in_company_currency)}
                  </span>
                )}
              </span>
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelected(expense)}
                  aria-label={`View ${expense.description}`}
                >
                  <Eye className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{selected?.description}</DialogTitle>
            <DialogDescription>Claim details</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Amount</p>
                  <p className="money text-sm font-medium">
                    <span className="money-unit">{selected.currency_code} </span>
                    {money(selected.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <StatusMark status={selected.status} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Category</p>
                  <p className="text-sm capitalize">
                    {(selected.category || "uncategorised").replace(/_/g, " ")}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Date</p>
                  <p className="text-sm">
                    {new Date(selected.expense_date).toLocaleDateString(undefined, {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              {selected.notes && (
                <div>
                  <p className="text-xs text-muted-foreground">Notes</p>
                  <p className="text-sm">{selected.notes}</p>
                </div>
              )}

              {selected.rejection_reason && (
                <div className="rounded-md border border-negative/40 bg-negative/5 p-3">
                  <p className="text-xs text-muted-foreground">Rejection reason</p>
                  <p className="text-sm text-negative">{selected.rejection_reason}</p>
                </div>
              )}

              {selected.receipt_url && (
                <div>
                  <p className="mb-2 text-xs text-muted-foreground">Receipt</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selected.receipt_url}
                    alt="Receipt"
                    className="max-h-80 rounded-md border object-contain"
                  />
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
