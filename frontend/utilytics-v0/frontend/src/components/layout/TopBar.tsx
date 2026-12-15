import { Menu } from 'lucide-react'
import { useData } from '@/context/DataContext'
import { dataSource } from '@/services/api'
import { formatNumber } from '@/utils/format'
import { GlobalSearch } from './GlobalSearch'

interface TopBarProps {
  title: string
  onOpenNav: () => void
}

export function TopBar({ title, onOpenNav }: TopBarProps) {
  const { dataset } = useData()
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-4 border-b border-border bg-background/95 px-4 backdrop-blur lg:px-6">
      <button
        type="button"
        onClick={onOpenNav}
        aria-label="Open navigation"
        className="-ml-1 rounded-sm p-1.5 text-muted hover:text-foreground lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      <h1 className="font-display text-xl font-semibold tracking-wide whitespace-nowrap uppercase">{title}</h1>

      <div className="flex flex-1 justify-center px-2">
        <GlobalSearch />
      </div>

      <div
        className="hidden items-center gap-2 rounded-sm border border-border px-2.5 py-1.5 text-xs text-muted md:flex"
        title={`Source: ${dataSource === 'mock' ? 'local mock dataset' : 'REST API'}`}
      >
        <span className="relative flex size-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-accent/50 motion-reduce:hidden" />
          <span className="relative size-2 rounded-full bg-accent" />
        </span>
        <span className="text-foreground">{dataSource === 'mock' ? 'Demo dataset' : 'Live API'}</span>
        <span className="hidden xl:inline">· {formatNumber(dataset.events.length)} events</span>
      </div>

      <div className="flex items-center gap-2.5" aria-label="Signed in as Demo Analyst">
        <div className="hidden flex-col items-end leading-tight sm:flex">
          <span className="text-sm text-foreground">Demo Analyst</span>
          <span className="text-[11px] text-subtle">Placeholder profile</span>
        </div>
        <div aria-hidden className="flex size-8 items-center justify-center rounded-sm border border-border-strong bg-panel-raised font-display text-sm font-semibold text-muted">
          DA
        </div>
      </div>
    </header>
  )
}
