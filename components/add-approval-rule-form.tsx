"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface AddApprovalRuleFormProps {
  companyId: string
}

const EXPENSE_CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "travel", label: "Travel" },
  { value: "meals", label: "Meals & Entertainment" },
  { value: "office_supplies", label: "Office Supplies" },
  { value: "software", label: "Software & Subscriptions" },
  { value: "equipment", label: "Equipment" },
  { value: "training", label: "Training & Education" },
  { value: "other", label: "Other" },
]

export function AddApprovalRuleForm({ companyId }: AddApprovalRuleFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    ruleType: "amount_based",
    minAmount: "",
    maxAmount: "",
    category: "all",
    requiresManagerApproval: true,
    requiresAdminApproval: false,
    priority: "1",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/approval-rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId,
          ruleType: formData.ruleType,
          minAmount: formData.minAmount ? Number.parseFloat(formData.minAmount) : null,
          maxAmount: formData.maxAmount ? Number.parseFloat(formData.maxAmount) : null,
          category: formData.category === "all" ? null : formData.category,
          requiresManagerApproval: formData.requiresManagerApproval,
          requiresAdminApproval: formData.requiresAdminApproval,
          priority: Number.parseInt(formData.priority),
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to create rule")
      }

      router.push("/dashboard/settings")
      router.refresh()
    } catch (error: any) {
      toast({
        title: "Rule not created",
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
        <Label htmlFor="ruleType">Rule Type</Label>
        <Select value={formData.ruleType} onValueChange={(value) => setFormData({ ...formData, ruleType: value })}>
          <SelectTrigger id="ruleType">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="amount_based">Amount Based</SelectItem>
            <SelectItem value="category_based">Category Based</SelectItem>
            <SelectItem value="combined">Combined (Amount + Category)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {(formData.ruleType === "amount_based" || formData.ruleType === "combined") && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="minAmount">Minimum amount</Label>
            <Input
              id="minAmount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={formData.minAmount}
              onChange={(e) => setFormData({ ...formData, minAmount: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxAmount">Maximum amount</Label>
            <Input
              id="maxAmount"
              type="number"
              step="0.01"
              placeholder="Leave empty for unlimited"
              value={formData.maxAmount}
              onChange={(e) => setFormData({ ...formData, maxAmount: e.target.value })}
            />
          </div>
        </div>
      )}

      {(formData.ruleType === "category_based" || formData.ruleType === "combined") && (
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
            <SelectTrigger id="category">
              <SelectValue />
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
      )}

      <div className="space-y-4">
        <Label>Required Approvers</Label>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="managerApproval"
            checked={formData.requiresManagerApproval}
            onCheckedChange={(checked) => setFormData({ ...formData, requiresManagerApproval: checked as boolean })}
          />
          <label
            htmlFor="managerApproval"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Requires Manager Approval
          </label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="adminApproval"
            checked={formData.requiresAdminApproval}
            onCheckedChange={(checked) => setFormData({ ...formData, requiresAdminApproval: checked as boolean })}
          />
          <label
            htmlFor="adminApproval"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Requires Admin Approval
          </label>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="priority">Priority (1 = highest)</Label>
        <Input
          id="priority"
          type="number"
          min="1"
          value={formData.priority}
          onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
          required
        />
        <p className="text-xs text-muted-foreground">Lower numbers are checked first.</p>
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Creating Rule...
          </>
        ) : (
          "Create rule"
        )}
      </Button>
    </form>
  )
}
