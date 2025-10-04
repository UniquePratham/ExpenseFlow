"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"

interface ApprovalRule {
  id: string
  rule_type: string
  min_amount: string | null
  max_amount: string | null
  category: string | null
  requires_manager_approval: boolean
  requires_admin_approval: boolean
  priority: number
  is_active: boolean
}

interface ApprovalRulesListProps {
  rules: ApprovalRule[]
}

export function ApprovalRulesList({ rules }: ApprovalRulesListProps) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  const handleDelete = async (ruleId: string) => {
    if (!confirm("Are you sure you want to delete this approval rule?")) {
      return
    }

    setLoading(ruleId)
    try {
      const response = await fetch(`/api/approval-rules/${ruleId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete rule")
      }

      router.refresh()
    } catch (error) {
      console.error("[v0] Error deleting rule:", error)
      alert("Failed to delete rule. Please try again.")
    } finally {
      setLoading(null)
    }
  }

  const formatAmount = (amount: string | null) => {
    if (!amount) return "N/A"
    return `$${Number.parseFloat(amount).toFixed(2)}`
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Type</TableHead>
            <TableHead>Amount Range</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Approvers</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-[70px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rules.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground">
                No approval rules configured. Add a rule to get started.
              </TableCell>
            </TableRow>
          ) : (
            rules.map((rule) => (
              <TableRow key={rule.id}>
                <TableCell className="font-medium capitalize">{rule.rule_type.replace("_", " ")}</TableCell>
                <TableCell>
                  {rule.min_amount || "0"} - {rule.max_amount ? formatAmount(rule.max_amount) : "∞"}
                </TableCell>
                <TableCell className="capitalize">{rule.category ? rule.category.replace("_", " ") : "All"}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {rule.requires_manager_approval && <Badge variant="secondary">Manager</Badge>}
                    {rule.requires_admin_approval && <Badge variant="default">Admin</Badge>}
                  </div>
                </TableCell>
                <TableCell>{rule.priority}</TableCell>
                <TableCell>
                  <Badge variant={rule.is_active ? "default" : "secondary"}>
                    {rule.is_active ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" disabled={loading === rule.id}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleDelete(rule.id)} className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
