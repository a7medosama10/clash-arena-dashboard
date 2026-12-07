import type { ReactNode } from 'react'
import { cn } from '@/core/lib/cn'

export function PageContainer({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6', className)}>{children}</div>
  )
}
