"use client"

import { useMemo } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { money as formatMoney } from "@/lib/utils"

type Point = { label: string; approved: number; pending: number }

/**
 * Approved and pending value, by month.
 *
 * A grouped bar rather than a line: the data is a monthly total, not a
 * continuous series, and a line would imply values between the months that do
 * not exist. Two series only, in the two money signals.
 *
 * `isAnimationActive={false}` because a research figure is drawn at its final
 * size on the first frame; an entrance animation on a data mark is a defect.
 */
export function CashFlowChart({ data, currency }: { data: Point[]; currency: string }) {
  if (data.length === 0) {
    return (
      <div className="grid h-56 place-items-center text-sm text-muted-foreground">
        No expenses in the last six months.
      </div>
    )
  }

  const format = (value: number) =>
    value >= 1000 ? `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k` : String(value)

  // A single month of data leaves the axis with one tick, which reads as a
  // broken chart. Pad the series to six months so the shape is legible even
  // when only one month has claims.
  const padded = useMemo(() => {
    if (data.length >= 2) return data
    const labels = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    const existing = data[0]
    if (!existing) return data
    const index = labels.indexOf(existing.label)
    const window = index >= 0 ? labels.slice(Math.max(0, index - 5), index + 1) : labels
    return window.map((label) =>
      label === existing.label ? existing : { label, approved: 0, pending: 0 },
    )
  }, [data])

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={padded} margin={{ top: 8, right: 8, bottom: 0, left: -12 }} barGap={2}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="2 4" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={48}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            tickFormatter={format}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)", opacity: 0.4 }}
            contentStyle={{
              background: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              fontSize: 12,
              color: "var(--popover-foreground)",
            }}
            formatter={(value: number, name: string) => [
              `${currency} ${formatMoney(value)}`,
              name === "approved" ? "Approved" : "Pending",
            ]}
          />
          <Bar
            dataKey="approved"
            fill="var(--positive)"
            radius={[3, 3, 0, 0]}
            maxBarSize={28}
            isAnimationActive={false}
          />
          <Bar
            dataKey="pending"
            fill="var(--warning)"
            radius={[3, 3, 0, 0]}
            maxBarSize={28}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
