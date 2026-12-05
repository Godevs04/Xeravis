'use client'

import type { ReactNode } from 'react'

import { NavigationProgress } from '@/components/layout/NavigationProgress'
import { SitePwa } from '@/components/pwa/SitePwa'
import { MotionProvider } from '@/providers/MotionProvider'
import { SmoothScroll } from '@/providers/SmoothScroll'
import { ThemeProvider } from '@/providers/ThemeProvider'
import { ToastProvider } from '@/providers/ToastProvider'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <MotionProvider>
        <SmoothScroll>
          <NavigationProgress />
          {children}
          <ToastProvider />
          <SitePwa />
        </SmoothScroll>
      </MotionProvider>
    </ThemeProvider>
  )
}
