'use client'

import * as React from 'react'
import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps,
} from 'next-themes'

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  // Use a deterministic default theme on first render to avoid
  // hydration mismatch where server HTML contains a theme class
  // (for example `dark`) but the client doesn't. Disable system
  // theme detection so the initial rendered HTML is consistent.
  return (
    <NextThemesProvider
      {...props}
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
    >
      {children}
    </NextThemesProvider>
  )
}
