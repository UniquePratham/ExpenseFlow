"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { LoadingScreen } from "./loading-screen"
import { useToast } from "@/hooks/use-toast"

interface AuthWrapperProps {
    children: React.ReactNode
    fallback?: React.ReactNode
}

export function AuthWrapper({ children, fallback }: AuthWrapperProps) {
    const router = useRouter()
    const { toast } = useToast()
    const [isChecking, setIsChecking] = useState(true)
    const [isAuthenticated, setIsAuthenticated] = useState(false)

    useEffect(() => {
        // Check authentication status
        const checkAuth = async () => {
            try {
                const response = await fetch("/api/auth/session", {
                    method: "GET",
                    credentials: "include",
                })

                if (!response.ok) {
                    // Not authenticated, show message and redirect to homepage
                    toast({
                        variant: "destructive",
                        title: "Access Denied",
                        description: "Please sign in to access this page.",
                    })
                    router.push("/")
                    return
                }

                const data = await response.json()
                if (!data.user) {
                    // No user session, show message and redirect to homepage
                    toast({
                        variant: "destructive",
                        title: "Session Expired",
                        description: "Your session has expired. Please sign in again.",
                    })
                    router.push("/")
                    return
                }

                // User is authenticated
                setIsAuthenticated(true)
            } catch (error) {
                console.error("Auth check failed:", error)
                // On error, show message and redirect to homepage for security
                toast({
                    variant: "destructive",
                    title: "Authentication Error",
                    description: "Unable to verify your session. Please try again.",
                })
                router.push("/")
            } finally {
                setIsChecking(false)
            }
        }

        checkAuth()
    }, [router, toast])

    if (isChecking) {
        return fallback || <LoadingScreen />
    }

    if (!isAuthenticated) {
        return fallback || <LoadingScreen />
    }

    return <>{children}</>
}

// Higher-order component for protecting pages
export function withAuth<T extends object>(Component: React.ComponentType<T>) {
    return function ProtectedComponent(props: T) {
        return (
            <AuthWrapper fallback={<LoadingScreen />}>
                <Component {...props} />
            </AuthWrapper>
        )
    }
}