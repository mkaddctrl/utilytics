import type { PositionKind } from '@/types'
import { cn } from '@/utils/format'
import type { MapView } from './TacticalMap'

export const KIND_LABELS: Record<PositionKind, { label: string; description: string }> = {
  cast: { label: 'Cast location', description: 'Where the player stood when using the ability' },
  landing: { label: 'Landing / placement', description: 'Where the ability landed or was deployed' },
  unknown: { label: 'Unknown location', description: 'Position recorded, but its meaning is unclear' },
}

export function KindGlyph({ kind, className }: { kind: PositionKind; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={cn('size-3.5 shrink-0', className)}>
      {kind === 'cast' && <circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" strokeWidth="2" />}
      {kind === 'landing' && <path d="M8 2L14 8L8 14L2 8Z" fill="currentColor" />}
      {kind === 'unknown' && (
        <rect x="3" y="3" width="10" height="10" fill="none" stroke="var(--color-muted)" strokeWidth="1.5" strokeDasharray="2.5 2" />
      )}
    </svg>
  )
}

export function MapLegend({ view, counts }: { view: MapView; counts?: Record<PositionKind, number> }) {
  if (view === 'heatmap') {
    return (
      <div className="flex flex-col gap-2 border border-border bg-background/90 px-3 py-2.5 backdrop-blur">
        <span className="label-caps text-muted">Density</span>
        <div className="h-1.5 w-40 bg-[linear-gradient(90deg,#e5484d26,#e5484d,#ff9a9d)]" />
        <div className="flex justify-between text-[11px] text-subtle">
          <span>Low</span>
          <span>High</span>
        </div>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-1.5 border border-border bg-background/90 px-3 py-2.5 backdrop-blur">
      {(Object.keys(KIND_LABELS) as PositionKind[]).map((kind) => (
        <div key={kind} className="flex items-center gap-2 text-xs text-foreground" title={KIND_LABELS[kind].description}>
          <KindGlyph kind={kind} className="text-foreground" />
          <span>{KIND_LABELS[kind].label}</span>
          {counts && <span className="ml-auto pl-3 tabular-nums text-muted">{counts[kind]}</span>}
        </div>
      ))}
      <div className="mt-1 flex items-center gap-3 border-t border-border pt-1.5 text-[11px] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-2 bg-accent" /> Attacking
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 bg-defense" /> Defending
        </span>
        <span className="flex items-center gap-1.5">
          <svg aria-hidden viewBox="0 0 16 4" className="w-4">
            <line x1="0" y1="2" x2="16" y2="2" stroke="currentColor" strokeDasharray="3 2" />
          </svg>
          Path
        </span>
      </div>
    </div>
  )
}
