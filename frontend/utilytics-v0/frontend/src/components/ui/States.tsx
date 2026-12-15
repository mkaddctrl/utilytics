import type { ReactNode } from 'react'
import { FlaskConical, SearchX } from 'lucide-react'
import { cn } from '@/utils/format'

export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm border border-accent/40 bg-accent-soft px-1.5 py-0.5 font-display text-[11px] font-semibold tracking-wider text-accent uppercase',
        className,
      )}
    >
      <FlaskConical aria-hidden className="size-3" />
      Demo data
    </span>
  )
}

export function DemoNotice({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 border border-border bg-panel px-4 py-2.5 text-xs text-muted">
      <DemoBadge className="shrink-0" />
      <p className="leading-relaxed text-pretty">{children}</p>
    </div>
  )
}

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 px-6 py-10 text-center', className)}>
      <SearchX aria-hidden className="size-6 text-subtle" />
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && <p className="max-w-xs text-xs leading-relaxed text-muted">{description}</p>}
      {action}
    </div>
  )
}

export function LoadingState({ label = 'Loading dataset' }: { label?: string }) {
  return (
    <div role="status" className="flex h-full flex-col items-center justify-center gap-3 text-muted">
      <div className="h-0.5 w-40 overflow-hidden bg-border">
        <div className="h-full w-1/3 animate-[loading_1s_ease-in-out_infinite] bg-accent" />
      </div>
      <span className="label-caps">{label}</span>
      <style>{'@keyframes loading{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}'}</style>
    </div>
  )
}

export function SideTag({ side }: { side: 'attack' | 'defense' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm px-1.5 py-0.5 font-display text-[11px] font-semibold tracking-wider uppercase',
        side === 'attack' ? 'bg-accent-soft text-accent' : 'bg-defense-soft text-defense',
      )}
    >
      {side === 'attack' ? 'ATK' : 'DEF'}
    </span>
  )
}
