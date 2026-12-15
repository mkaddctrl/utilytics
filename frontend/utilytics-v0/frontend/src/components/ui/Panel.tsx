import type { ReactNode } from 'react'
import { cn } from '@/utils/format'

interface PanelProps {
  title?: string
  subtitle?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}

export function Panel({ title, subtitle, actions, children, className, bodyClassName }: PanelProps) {
  return (
    <section className={cn('flex min-w-0 flex-col border border-border bg-panel', className)}>
      {(title || actions) && (
        <header className="flex min-h-11 items-center justify-between gap-3 border-b border-border px-4 py-2">
          <div className="flex min-w-0 items-baseline gap-2">
            {title && <h2 className="label-caps truncate text-foreground">{title}</h2>}
            {subtitle && <span className="truncate text-xs text-muted">{subtitle}</span>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn('min-h-0 flex-1 p-4', bodyClassName)}>{children}</div>
    </section>
  )
}
