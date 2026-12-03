"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

interface TeamMember {
  id: string
  name: string
  email: string
  role: string
  manager_id: string | null
  is_active: boolean
  created_at: string
}

interface TeamMembersListProps {
  members: TeamMember[]
  currentUserId: string
}

export function TeamMembersList({ members, currentUserId }: TeamMembersListProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [pendingDeactivate, setPendingDeactivate] = useState<TeamMember | null>(null)
  const [working, setWorking] = useState(false)

  async function handleDeactivate() {
    if (!pendingDeactivate) return
    setWorking(true)
    try {
      const response = await fetch(`/api/users/${pendingDeactivate.id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to deactivate user")
      setPendingDeactivate(null)
      router.refresh()
    } catch {
      toast({
        title: "Member not deactivated",
        description: "The server rejected the request. Try again.",
        variant: "destructive",
      })
    } finally {
      setWorking(false)
    }
  }

  if (members.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border px-6 py-12 text-center">
        <p className="text-sm font-medium">No one else in this workspace yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Add a teammate and they can submit claims immediately.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="rows">
        <div className="row-head grid grid-cols-[1.6fr_1fr_0.8fr_auto] items-center gap-4">
          <span>Person</span>
          <span>Role</span>
          <span>Status</span>
          <span className="sr-only">Actions</span>
        </div>
        {members.map((member) => (
          <div
            key={member.id}
            className="row grid grid-cols-[1.6fr_1fr_0.8fr_auto] items-center gap-4"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {member.name}
                {member.id === currentUserId && (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">you</span>
                )}
              </p>
              <p className="truncate text-xs text-muted-foreground">{member.email}</p>
            </div>
            <span className="text-sm capitalize">{member.role}</span>
            <span className={`status status-${member.is_active ? "approved" : "rejected"}`}>
              <span className="status-dot" />
              {member.is_active ? "Active" : "Inactive"}
            </span>
            <div className="flex justify-end">
              {member.id !== currentUserId && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Deactivate ${member.name}`}
                  onClick={() => setPendingDeactivate(member)}
                >
                  <Trash2 className="size-4" />
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog
        open={pendingDeactivate !== null}
        onOpenChange={(open) => !open && setPendingDeactivate(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deactivate {pendingDeactivate?.name}?</DialogTitle>
            <DialogDescription>
              They lose access immediately. Their past claims stay in the ledger and remain
              attributable to them.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingDeactivate(null)} disabled={working}>
              Keep access
            </Button>
            <Button variant="destructive" onClick={handleDeactivate} disabled={working}>
              {working ? "Deactivating" : "Deactivate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
