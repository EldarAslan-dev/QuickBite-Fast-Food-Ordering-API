import { QueryClientProvider } from '@tanstack/react-query'
import { LazyMotion, MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import { Toaster } from 'sonner'
import { queryClient } from '@/lib/queryClient'
import { useAuth } from '@/stores/auth.store'

useAuth.subscribe((state, previous) => {
  if (previous.session && previous.session.userId !== state.session?.userId) {
    void queryClient.cancelQueries()
    queryClient.clear()
  }
})

const motionFeatures = () => import('@/components/common/motionFeatures').then((module) => module.default)

export function AppProviders({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>
    <MotionConfig reducedMotion="user">
      <LazyMotion features={motionFeatures} strict>{children}</LazyMotion>
      <Toaster position="top-right" richColors closeButton />
    </MotionConfig>
  </QueryClientProvider>
}
