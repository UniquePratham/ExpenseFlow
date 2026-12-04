"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  Users,
  Receipt,
  CheckSquare,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import { useState } from "react"
import { ThemeToggle } from "@/components/theme-toggle"
import { useToast } from "@/hooks/use-toast"

interface DashboardNavProps {
  user: {
    name: string
    email: string
    role: string
  }
  company?: {
    name: string
    currency_code: string
  }
}

/**
 * The application shell.
 *
 * A rail on the left carrying identity and navigation, and a content column
 * that is a fixed frame — the page heading stays put and only the body scrolls.
 */
export function DashboardNav({ user, company }: DashboardNavProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { toast } = useToast()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/signout", { method: "POST" })
      toast({ title: "Signed out", description: "You have been signed out." })
      setTimeout(() => {
        router.push("/auth/signin")
        router.refresh()
      }, 400)
    } catch (error) {
      console.error("Signout error:", error)
      toast({
        variant: "destructive",
        title: "Could not sign out",
        description: "Please try again.",
      })
    }
  }

  const navigation = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard, roles: ["admin", "manager", "employee"] },
    { name: "Expenses", href: "/dashboard/expenses", icon: Receipt, roles: ["admin", "manager", "employee"] },
    { name: "Approvals", href: "/dashboard/approvals", icon: CheckSquare, roles: ["admin", "manager"] },
    { name: "Team", href: "/dashboard/team", icon: Users, roles: ["admin"] },
    { name: "Rules", href: "/dashboard/settings", icon: Settings, roles: ["admin"] },
  ]

  const items = navigation.filter((item) => item.roles.includes(user.role))
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  const rail = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="grid size-8 flex-none place-items-center rounded-md bg-primary text-primary-foreground">
          <Receipt className="size-4" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold leading-tight">ExpenseFlow</div>
          <div className="truncate text-xs text-muted-foreground">{company?.name ?? "Workspace"}</div>
        </div>
      </div>

      <nav className="flex flex-col gap-0.5 px-3">
        {items.map((item) => {
          const isActive =
            item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href)
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-primary font-medium text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <item.icon className="size-4 flex-none" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-3 border-t px-3 py-4">
        <div className="flex items-center gap-2.5 px-2">
          <div className="grid size-8 flex-none place-items-center rounded-full bg-muted text-xs font-semibold">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium leading-tight">{user.name}</div>
            <div className="truncate text-xs capitalize text-muted-foreground">{user.role}</div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="sm"
            className="flex-1 justify-start gap-2 text-muted-foreground"
            onClick={handleSignOut}
          >
            <LogOut className="size-4" />
            Sign out
          </Button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 border-b bg-background lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground">
              <Receipt className="size-3.5" />
            </div>
            <span className="text-sm font-semibold">ExpenseFlow</span>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>
      </div>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-60 border-r bg-sidebar text-sidebar-foreground transition-transform lg:translate-x-0",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >        {rail}
      </aside>

      {mobileMenuOpen && (
        // A presentation layer that closes the drawer on a click outside it.
        // The drawer has its own labelled close button, so a keyboard user has
        // a real control for the same action.
        <div
          className="fixed inset-0 z-30 bg-background/70 backdrop-blur-sm lg:hidden"
          role="presentation"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div className="h-14 lg:hidden" />
    </>
  )
}
