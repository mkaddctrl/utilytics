import type { ReactNode } from 'react'
import { cn, formatNumber } from '@/utils/format'

export interface BarListItem {
  key: string
  label: ReactNode
  meta?: ReactNode
  value: number
}

interface BarListProps {
  items: BarListItem[]
  tone?: 'accent' | 'neutral' | 'defense'
  onSelect?: (key: string) => void
  activeKey?: string
}

const TONES = {
  accent: 'bg-accent/70',
  neutral: 'bg-foreground/25',
  defense: 'bg-defense/60',
}

export function BarList({ items, tone = 'accent', onSelect, activeKey }: BarListProps) {
  const max = Math.max(1, ...items.map((i) => i.value))
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item) => {
        const content = (
          <>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-baseline gap-2 truncate">
                <span className="truncate text-foreground">{item.label}</span>
                {item.meta && <span className="truncate text-xs text-muted">{item.meta}</span>}
              </span>
              <span className="shrink-0 tabular-nums text-muted">{formatNumber(item.value)}</span>
            </div>
            <div className="h-1 w-full bg-border">
              <div
                className={cn('h-full transition-[width] duration-500', TONES[tone])}
                style={{ width: `${(item.value / max) * 100}%` }}
              />
            </div>
          </>
        )
        return (
          <li key={item.key}>
            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(item.key)}
                className={cn(
                  'flex w-full flex-col gap-1.5 rounded-sm px-1 py-0.5 text-left transition-colors hover:bg-panel-raised',
                  activeKey === item.key && 'bg-panel-raised',
                )}
              >
                {content}
              </button>
            ) : (
              <div className="flex flex-col gap-1.5 px-1 py-0.5">{content}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
