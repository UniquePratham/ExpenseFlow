"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Upload, Scan } from "lucide-react"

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
  { value: "USD", label: "USD - US Dollar" },
  { value: "EUR", label: "EUR - Euro" },
  { value: "GBP", label: "GBP - British Pound" },
  { value: "JPY", label: "JPY - Japanese Yen" },
  { value: "CAD", label: "CAD - Canadian Dollar" },
  { value: "AUD", label: "AUD - Australian Dollar" },
  { value: "INR", label: "INR - Indian Rupee" },
]

interface SubmitExpenseFormProps {
  employeeId: string
  companyId: string
}

export function SubmitExpenseForm({ employeeId, companyId }: SubmitExpenseFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    currencyCode: "USD",
    category: "",
    expenseDate: new Date().toISOString().split("T")[0],
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate image file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
      if (!allowedTypes.includes(file.type)) {
        alert('Please upload only image files (JPG, PNG, GIF, WebP)')
        e.target.value = '' // Clear the input
        return
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image file too large. Maximum size is 5MB.')
        e.target.value = '' // Clear the input
        return
      }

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

      // Update form data with scanned information
      setFormData((prev) => ({
        ...prev,
        description: data.description || prev.description,
        amount: data.amount || prev.amount,
        category: data.category || prev.category,
      }))
    } catch (error) {
      console.error("Error scanning receipt:", error)
      alert("Failed to scan receipt. Please fill the form manually.")
    } finally {
      setScanning(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Upload receipt if provided
      let receiptUrl = null
      if (receiptFile) {
        const uploadFormData = new FormData()
        uploadFormData.append("file", receiptFile)

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: uploadFormData,
        })

        if (!uploadResponse.ok) {
          const uploadError = await uploadResponse.json()
          throw new Error(uploadError.error || "Failed to upload receipt image")
        }

        const uploadData = await uploadResponse.json()
        receiptUrl = uploadData.url
        console.log("Receipt uploaded successfully:", uploadData.filename)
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
      console.error("Error submitting expense:", error)
      alert(error.message || "Failed to submit expense. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Enter expense description..."
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          <Select value={formData.currencyCode} onValueChange={(value) => setFormData({ ...formData, currencyCode: value })}>
            <SelectTrigger id="currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((currency) => (
                <SelectItem key={currency.value} value={currency.value}>
                  {currency.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
            <SelectTrigger id="category">
              <SelectValue placeholder="Select category" />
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
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Receipt Upload
          </CardTitle>
          <CardDescription>
            Upload an image of your receipt (JPG, PNG, GIF, WebP - Max 5MB)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="receipt">Receipt Image</Label>
            <Input
              id="receipt"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>

          {receiptPreview && (
            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="flex gap-4">
                <img
                  src={receiptPreview}
                  alt="Receipt preview"
                  className="w-32 h-32 object-cover rounded-lg border"
                />
                <div className="flex-1">
                  <Button type="button" variant="outline" onClick={handleScanReceipt} disabled={scanning}>
                    {scanning ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Scanning...
                      </>
                    ) : (
                      <>
                        <Scan className="mr-2 h-4 w-4" />
                        Scan Receipt
                      </>
                    )}
                  </Button>
                  <p className="text-sm text-muted-foreground mt-2">
                    Click to automatically extract information from the receipt
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Submitting Expense...
          </>
        ) : (
          "Submit Expense"
        )}
      </Button>
    </form>
  )
}