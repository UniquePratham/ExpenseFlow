"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, AlertTriangle } from "lucide-react"

export function SecurityNotice() {
    const searchParams = useSearchParams()
    const [showNotice, setShowNotice] = useState(false)
    const [noticeType, setNoticeType] = useState<"auth" | "session" | "access">("auth")

    useEffect(() => {
        // Check if user was redirected due to security reasons
        const redirectReason = searchParams.get("redirected")
        const fromPath = searchParams.get("from")

        if (redirectReason || fromPath?.startsWith("/dashboard")) {
            setShowNotice(true)

            if (redirectReason === "session") {
                setNoticeType("session")
            } else if (redirectReason === "access") {
                setNoticeType("access")
            } else {
                setNoticeType("auth")
            }

            // Auto-hide after 10 seconds
            const timer = setTimeout(() => {
                setShowNotice(false)
            }, 10000)

            return () => clearTimeout(timer)
        }
    }, [searchParams])

    if (!showNotice) return null

    const getNoticeContent = () => {
        switch (noticeType) {
            case "session":
                return {
                    icon: <AlertTriangle className="h-4 w-4" />,
                    title: "Session Expired",
                    description: "Your session has expired for security reasons. Please sign in again to continue.",
                    variant: "destructive" as const
                }
            case "access":
                return {
                    icon: <Shield className="h-4 w-4" />,
                    title: "Access Restricted",
                    description: "You need to be signed in to access dashboard features. Please sign in to continue.",
                    variant: "destructive" as const
                }
            default:
                return {
                    icon: <Shield className="h-4 w-4" />,
                    title: "Authentication Required",
                    description: "Please sign in to access your dashboard and manage your expenses.",
                    variant: "default" as const
                }
        }
    }

    const content = getNoticeContent()

    return (
        <div className="container mx-auto px-4 py-4">
            <Alert variant={content.variant} className="max-w-2xl mx-auto">
                {content.icon}
                <AlertDescription className="ml-2">
                    <strong>{content.title}:</strong> {content.description}
                </AlertDescription>
            </Alert>
        </div>
    )
}