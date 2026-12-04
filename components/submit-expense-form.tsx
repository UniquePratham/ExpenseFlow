"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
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
  { value: "AED", label: "AED - UAE Dirham" },
  { value: "SGD", label: "SGD - Singapore Dollar" },
  { value: "CHF", label: "CHF - Swiss Franc" },
  { value: "CNY", label: "CNY - Chinese Yuan" },
  { value: "BRL", label: "BRL - Brazilian Real" },
  { value: "ZAR", label: "ZAR - South African Rand" },
  { value: "NZD", label: "NZD - New Zealand Dollar" },
  { value: "SEK", label: "SEK - Swedish Krona" },
  { value: "NOK", label: "NOK - Norwegian Krone" },
  { value: "DKK", label: "DKK - Danish Krone" },
  { value: "PLN", label: "PLN - Polish Zloty" },
  { value: "TRY", label: "TRY - Turkish Lira" },
  { value: "MXN", label: "MXN - Mexican Peso" },
  { value: "PHP", label: "PHP - Philippine Peso" },
  { value: "IDR", label: "IDR - Indonesian Rupiah" },
  { value: "MYR", label: "MYR - Malaysian Ringgit" },
  { value: "THB", label: "THB - Thai Baht" },
  { value: "VND", label: "VND - Vietnamese Dong" },
  { value: "PKR", label: "PKR - Pakistani Rupee" },
  { value: "BDT", label: "BDT - Bangladeshi Taka" },
  { value: "LKR", label: "LKR - Sri Lankan Rupee" },
  { value: "NGN", label: "NGN - Nigerian Naira" },
  { value: "KES", label: "KES - Kenyan Shilling" },
  { value: "EGP", label: "EGP - Egyptian Pound" },
  { value: "SAR", label: "SAR - Saudi Riyal" },
  { value: "ILS", label: "ILS - Israeli Shekel" },
  { value: "KRW", label: "KRW - South Korean Won" },
  { value: "TWD", label: "TWD - New Taiwan Dollar" },
  { value: "HKD", label: "HKD - Hong Kong Dollar" },
  { value: "RUB", label: "RUB - Russian Ruble" },
  { value: "UAH", label: "UAH - Ukrainian Hryvnia" },
  { value: "RON", label: "RON - Romanian Leu" },
  { value: "CZK", label: "CZK - Czech Koruna" },
  { value: "HUF", label: "HUF - Hungarian Forint" },
  { value: "ARS", label: "ARS - Argentine Peso" },
  { value: "CLP", label: "CLP - Chilean Peso" },
  { value: "COP", label: "COP - Colombian Peso" },
  { value: "PEN", label: "PEN - Peruvian Sol" },
]

interface SubmitExpenseFormProps {
  employeeId: string
  companyId: string
  // The company's base currency, so the form defaults to the currency the
  // expense will actually be reported in.
  companyCurrency?: string
}

/** Marks a value the receipt scan filled and the user has not edited. */
function ReadFromReceipt({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <span className="ml-2 inline-flex items-center gap-1 text-[11px] font-normal text-muted-foreground">
      <Scan className="size-3" />
      read from receipt
    </span>
  )
}

export function SubmitExpenseForm({ employeeId, companyId, companyCurrency }: SubmitExpenseFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null)
  const [scanResult, setScanResult] = useState<{
    confidence: number
    rawText: string
    merchant: string | null
    currency: string | null
  } | null>(null)
  const [scanError, setScanError] = useState<string | null>(null)
  // Which fields the last scan filled. A value the machine read and the user
  // has not touched is marked, so nobody submits an uncertain extraction
  // believing they typed it.
  const [fromScan, setFromScan] = useState<Record<string, boolean>>({})

  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    currencyCode: companyCurrency || "USD",
    category: "",
    // Empty until mounted: the server and the browser can sit in different
    // timezones, so rendering a date during SSR is a hydration mismatch.
    expenseDate: "",
  })

  useEffect(() => {
    setFormData((prev) =>
      prev.expenseDate ? prev : { ...prev, expenseDate: new Date().toISOString().split("T")[0] }
    )
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate image file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Unsupported file",
          description: "Upload a JPG, PNG, GIF or WebP image.",
          variant: "destructive",
        })
        e.target.value = '' // Clear the input
        return
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Receipts must be 5 MB or smaller.",
          variant: "destructive",
        })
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
      toast({
        title: "No receipt attached",
        description: "Attach a receipt image before scanning.",
        variant: "destructive",
      })
      return
    }

    setScanning(true)
    setScanError(null)
    setScanResult(null)
    try {
      const formData = new FormData()
      formData.append("receipt", receiptFile)

      const response = await fetch("/api/expenses/scan", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to scan receipt")
      }

      // Only overwrite a field the user has not already typed into, so a scan
      // never silently discards their input.
      const filled: Record<string, boolean> = {}
      setFormData((prev) => {
        const next = { ...prev }
        if (!prev.description && data.description) {
          next.description = data.description
          filled.description = true
        }
        if (!prev.amount && data.amount != null) {
          next.amount = String(data.amount)
          filled.amount = true
        }
        if (!prev.category && data.category) {
          next.category = data.category
          filled.category = true
        }
        if (data.currency && CURRENCIES.some((c) => c.value === data.currency)) {
          next.currencyCode = data.currency
          filled.currencyCode = true
        }
        if (data.date) {
          next.expenseDate = data.date
          filled.expenseDate = true
        }
        return next
      })
      setFromScan(filled)

      setScanResult({
        confidence: data.confidence ?? 0,
        rawText: data.rawText || "",
        merchant: data.merchant ?? null,
        currency: data.currency ?? null,
      })
    } catch (error: any) {
      console.error("Error scanning receipt:", error)
      setScanError(error.message || "Failed to scan receipt. Please fill the form manually.")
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
      toast({
        title: "Claim not submitted",
        description: error.message || "The server rejected the request. Try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="description">
          Description
          <ReadFromReceipt show={!!fromScan.description} />
        </Label>
        <Textarea
          id="description"
          placeholder="What was this for?"
          value={formData.description}
          onChange={(e) => {
            setFormData({ ...formData, description: e.target.value })
            setFromScan((prev) => ({ ...prev, description: false }))
          }}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="amount">
            Amount
            <ReadFromReceipt show={!!fromScan.amount} />
          </Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            placeholder="0.00"
            value={formData.amount}
            onChange={(e) => {
              setFormData({ ...formData, amount: e.target.value })
              setFromScan((prev) => ({ ...prev, amount: false }))
            }}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="currency">
            Currency
            <ReadFromReceipt show={!!fromScan.currencyCode} />
          </Label>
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
          <Label htmlFor="category">
            Category
            <ReadFromReceipt show={!!fromScan.category} />
          </Label>
          <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
            <SelectTrigger id="category">
              <SelectValue placeholder="Choose a category" />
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
          <Label htmlFor="date">
            Date
            <ReadFromReceipt show={!!fromScan.expenseDate} />
          </Label>
          <Input
            id="date"
            type="date"
            value={formData.expenseDate}
            onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="border-t border-border pt-6">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-medium">
            <Upload className="size-4" />
            Receipt
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            JPG, PNG, GIF or WebP, up to 5 MB. The text is read by this app's own OCR, not sent to
            a third-party service.
          </p>
        </div>
        <div className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="receipt">Receipt image</Label>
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
                    Reads the receipt and fills in the fields below. You confirm each one.
                  </p>
                </div>
              </div>
            </div>
          )}

          {scanError && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
              {scanError}
            </div>
          )}

          {scanResult && (
            <div className="rounded-lg border bg-muted/40 p-3 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium">
                  Scanned with {scanResult.confidence}% confidence
                </p>
                <span className="text-xs text-muted-foreground">
                  {scanResult.merchant ? `Merchant: ${scanResult.merchant}` : "Merchant not detected"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Check the fields below before submitting — OCR can misread a digit.
              </p>
              <details className="text-xs">
                <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                  Show the text that was read
                </summary>
                <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded bg-background p-2 font-mono text-[11px] leading-relaxed">
                  {scanResult.rawText}
                </pre>
              </details>
            </div>
          )}
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Submitting claim
          </>
        ) : (
          "Submit claim"
        )}
      </Button>
    </form>
  )
}