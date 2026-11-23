"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { format } from "date-fns"
import { Eye } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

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

interface ExpensesListProps {
  expenses: Expense[]
  currencyCode: string
}

export function ExpensesList({ expenses, currencyCode }: ExpensesListProps) {
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null)

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "approved":
        return "default"
      case "pending":
        return "secondary"
      case "rejected":
        return "destructive"
      default:
        return "outline"
    }
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  No expenses found
                </TableCell>
              </TableRow>
            ) : (
              expenses.map((expense) => (
                <TableRow key={expense.id}>
                  <TableCell>{format(new Date(expense.expense_date), "MMM dd, yyyy")}</TableCell>
                  <TableCell className="font-medium">{expense.description}</TableCell>
                  <TableCell className="capitalize">{(expense.category || "uncategorised").replace(/_/g, " ")}</TableCell>
                  <TableCell>
                    {expense.currency_code} {Number.parseFloat(expense.amount).toFixed(2)}
                    {expense.currency_code !== currencyCode && (
                      <span className="text-xs text-muted-foreground ml-1">
                        ({currencyCode} {Number.parseFloat(expense.amount_in_company_currency).toFixed(2)})
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(expense.status)} className="capitalize">
                      {expense.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => setSelectedExpense(expense)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Expense Details</DialogTitle>
                          <DialogDescription>View complete expense information</DialogDescription>
                        </DialogHeader>
                        {selectedExpense && (
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-muted-foreground">Description</p>
                                <p className="font-medium">{selectedExpense.description}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Category</p>
                                <p className="font-medium capitalize">{(selectedExpense.category || "uncategorised").replace(/_/g, " ")}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Amount</p>
                                <p className="font-medium">
                                  {selectedExpense.currency_code} {Number.parseFloat(selectedExpense.amount).toFixed(2)}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Date</p>
                                <p className="font-medium">{format(new Date(selectedExpense.expense_date), "PPP")}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Status</p>
                                <Badge variant={getStatusBadgeVariant(selectedExpense.status)} className="capitalize">
                                  {selectedExpense.status}
                                </Badge>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Submitted</p>
                                <p className="font-medium">{format(new Date(selectedExpense.created_at), "PPP")}</p>
                              </div>
                            </div>

                            {selectedExpense.notes && (
                              <div>
                                <p className="text-sm text-muted-foreground">Notes</p>
                                <p className="font-medium">{selectedExpense.notes}</p>
                              </div>
                            )}

                            {selectedExpense.rejection_reason && (
                              <div className="rounded-lg bg-destructive/10 p-4">
                                <p className="text-sm text-muted-foreground">Rejection Reason</p>
                                <p className="font-medium text-destructive">{selectedExpense.rejection_reason}</p>
                              </div>
                            )}

                            {selectedExpense.receipt_url && (
                              <div>
                                <p className="text-sm text-muted-foreground mb-2">Receipt</p>
                                <img
                                  src={selectedExpense.receipt_url || "/placeholder.svg"}
                                  alt="Receipt"
                                  className="rounded-lg border max-h-96 object-contain"
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
