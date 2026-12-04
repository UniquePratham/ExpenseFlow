"use client"

import * as React from 'react'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/toaster'

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem={true}
            // A theme change should not animate every colour on the page: the
            // transition makes the switch feel like a glitch rather than a
            // setting. `disableTransitionOnChange` suppresses it for the frame.
            disableTransitionOnChange
        >
            {children}
            <Toaster />
        </ThemeProvider>
    )
}

export default Providers
