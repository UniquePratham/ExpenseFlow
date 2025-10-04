"use client"

import { useEffect, useState } from "react"

export function LoadingScreen() {
    const [progress, setProgress] = useState(0)

    useEffect(() => {
        const timer = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 95) return 95
                const increment = Math.random() * 10
                return Math.min(prev + increment, 95)
            })
        }, 200)

        return () => clearInterval(timer)
    }, [])

    return (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
            {/* Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-green-500/5 rounded-full blur-3xl animate-pulse delay-500"></div>
            </div>

            <div className="relative z-10 flex flex-col items-center space-y-8">
                {/* Logo and Brand */}
                <div className="flex flex-col items-center space-y-4">
                    <div className="relative">
                        <div className="h-16 w-16 rounded-2xl overflow-hidden shadow-2xl">
                            <img
                                src="/logo.png"
                                alt="ExpenseFlow Logo"
                                className="h-full w-full object-contain animate-pulse"
                            />
                        </div>
                        {/* Animated Ring */}
                        <div className="absolute inset-0 rounded-2xl border-2 border-primary/30 animate-ping"></div>
                    </div>
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-foreground">ExpenseFlow</h2>
                        <p className="text-sm text-muted-foreground mt-1">Loading your workspace...</p>
                    </div>
                </div>

                {/* Animated Progress Bar */}
                <div className="w-64 space-y-3">
                    <div className="h-1 bg-muted rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-primary to-blue-500 rounded-full transition-all duration-500 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <div className="text-center">
                        <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
                    </div>
                </div>

                {/* Animated Dots */}
                <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-200"></div>
                </div>

                {/* Floating Cards Animation */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-20 left-10 opacity-10">
                        <div className="w-8 h-8 bg-primary rounded-lg animate-float"></div>
                    </div>
                    <div className="absolute top-32 right-16 opacity-10">
                        <div className="w-6 h-6 bg-green-500 rounded-lg animate-float-delay-1"></div>
                    </div>
                    <div className="absolute bottom-32 left-20 opacity-10">
                        <div className="w-7 h-7 bg-blue-500 rounded-lg animate-float-delay-2"></div>
                    </div>
                    <div className="absolute bottom-20 right-10 opacity-10">
                        <div className="w-5 h-5 bg-purple-500 rounded-lg animate-float-delay-3"></div>
                    </div>
                </div>
            </div>
        </div>
    )
}