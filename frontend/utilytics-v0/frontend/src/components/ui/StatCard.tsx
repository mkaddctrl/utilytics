import type { ReactNode } from 'react'
import { cn } from '@/utils/format'

interface StatCardProps {
  label: string
  value: ReactNode
  detail?: ReactNode
  accent?: boolean
}

export function StatCard({ label, value, detail, accent }: StatCardProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1 bg-panel px-4 py-3">
      <span className="label-caps text-muted">{label}</span>
      <span
        className={cn(
          'font-display text-3xl leading-none font-semibold tabular-nums',
          accent ? 'text-accent' : 'text-foreground',
        )}
      >
        {value}
      </span>
      {detail && <span className="truncate text-xs text-muted">{detail}</span>}
    </div>
  )
}

export function StatStrip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('grid gap-px border border-border bg-border', className)}>{children}</div>
  )
}
