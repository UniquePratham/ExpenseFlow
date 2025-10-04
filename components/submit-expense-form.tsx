"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Scan } from "lucide-react"

interface SubmitExpenseFormProps {
  employeeId: string
  companyId: string
  companyCurrency: string
}

const EXPENSE_CATEGORIES = [
  { value: "travel", label: "Travel" },
  { value: "meals", label: "Meals & Entertainment" },
  { value: "office_supplies", label: "Office Supplies" },
  { value: "software", label: "Software & Subscriptions" },
  { value: "equipment", label: "Equipment" },
  { value: "training", label: "Training & Education" },
  { value: "other", label: "Other" },
]

const CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "JPY", symbol: "¥" },
  { code: "CAD", symbol: "C$" },
  { code: "AUD", symbol: "A$" },
  { code: "INR", symbol: "₹" },
]

export function SubmitExpenseForm({ employeeId, companyId, companyCurrency }: SubmitExpenseFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    currencyCode: companyCurrency,
    category: "",
    expenseDate: new Date().toISOString().split("T")[0],
    notes: "",
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setReceiptFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setReceiptPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleScanReceipt = async () => {
    if (!receiptFile) {
      alert("Please upload a receipt first")
      return
    }

    setScanning(true)
    try {
      const formData = new FormData()
      formData.append("receipt", receiptFile)

      const response = await fetch("/api/expenses/scan", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Failed to scan receipt")
      }

      const data = await response.json()

      // Auto-fill form with scanned data
      setFormData((prev) => ({
        ...prev,
        description: data.description || prev.description,
        amount: data.amount || prev.amount,
        expenseDate: data.date || prev.expenseDate,
        category: data.category || prev.category,
      }))
    } catch (error) {
      console.error("[v0] Error scanning receipt:", error)
      alert("Failed to scan receipt. Please fill in the details manually.")
    } finally {
      setScanning(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Upload receipt first if exists
      let receiptUrl = null
      if (receiptFile) {
        const uploadFormData = new FormData()
        uploadFormData.append("file", receiptFile)

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: uploadFormData,
        })

        if (!uploadResponse.ok) {
          throw new Error("Failed to upload receipt")
        }

        const uploadData = await uploadResponse.json()
        receiptUrl = uploadData.url
      }

      // Create expense
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId,
          companyId,
          description: formData.description,
          amount: Number.parseFloat(formData.amount),
          currencyCode: formData.currencyCode,
          category: formData.category,
          expenseDate: formData.expenseDate,
          notes: formData.notes,
          receiptUrl,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to submit expense")
      }

      router.push("/dashboard/expenses")
      router.refresh()
    } catch (error: any) {
      console.error("[v0] Error submitting expense:", error)
      alert(error.message || "Failed to submit expense. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Receipt Upload */}
      <div className="space-y-2">
        <Label htmlFor="receipt">Receipt (Optional)</Label>
        <div className="flex gap-2">
          <Input id="receipt" type="file" accept="image/*" onChange={handleFileChange} className="flex-1" />
          {receiptFile && (
            <Button type="button" variant="outline" onClick={handleScanReceipt} disabled={scanning}>
              {scanning ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <Scan className="mr-2 h-4 w-4" />
                  Scan
                </>
              )}
            </Button>
          )}
        </div>
        {receiptPreview && (
          <div className="mt-2">
            <img
              src={receiptPreview || "/placeholder.svg"}
              alt="Receipt preview"
              className="rounded-lg border max-h-48 object-contain"
            />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          placeholder="e.g., Client dinner at Restaurant XYZ"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount</Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            placeholder="0.00"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="currency">Currency</Label>
          <Select
            value={formData.currencyCode}
            onValueChange={(value) => setFormData({ ...formData, currencyCode: value })}
          >
            <SelectTrigger id="currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((currency) => (
                <SelectItem key={currency.code} value={currency.code}>
                  {currency.code} ({currency.symbol})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
          <SelectTrigger id="category">
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {EXPENSE_CATEGORIES.map((category) => (
              <SelectItem key={category.value} value={category.value}>
                {category.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="date">Expense Date</Label>
        <Input
          id="date"
          type="date"
          value={formData.expenseDate}
          onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes (Optional)</Label>
        <Textarea
          id="notes"
          placeholder="Add any additional details..."
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={3}
        />
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Submitting...
          </>
        ) : (
          "Submit Expense"
        )}
      </Button>
    </form>
  )
}
