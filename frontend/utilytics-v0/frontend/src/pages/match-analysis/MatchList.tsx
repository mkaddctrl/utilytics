import { useMemo, useState } from 'react'
import { Segmented } from '@/components/ui/Controls'
import { useData } from '@/context/DataContext'
import type { Match, MapId } from '@/types'
import { cn, formatDate } from '@/utils/format'

interface MatchListProps {
  matches: Match[]
  activeId: string
  onSelect: (id: string) => void
}

export function MatchList({ matches, activeId, onSelect }: MatchListProps) {
  const { teamById, mapById, dataset } = useData()
  const [mapFilter, setMapFilter] = useState<MapId | 'all'>('all')
  const visible = useMemo(() => matches.filter((m) => mapFilter === 'all' || m.mapId === mapFilter), [matches, mapFilter])

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-2 border-b border-border p-4">
        <span className="label-caps text-foreground">
          Matches <span className="text-subtle">· {visible.length}</span>
        </span>
        <Segmented<MapId | 'all'>
          size="sm"
          value={mapFilter}
          onChange={setMapFilter}
          options={[{ value: 'all', label: 'All' }, ...dataset.maps.map((m) => ({ value: m.id, label: m.name.slice(0, 3) }))]}
        />
      </div>
      <ul className="flex max-h-72 flex-col overflow-auto lg:max-h-[calc(100vh-10rem)]">
        {visible.map((m) => {
          const active = m.id === activeId
          const a = teamById.get(m.teamAId)
          const b = teamById.get(m.teamBId)
          return (
            <li key={m.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(m.id)}
                className={cn(
                  'relative flex w-full flex-col gap-1 border-b border-border px-4 py-2.5 text-left transition-colors',
                  active ? 'bg-panel-raised' : 'hover:bg-panel-raised/50',
                )}
              >
                {active && <span aria-hidden className="absolute inset-y-0 left-0 w-0.5 bg-accent" />}
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm text-foreground">
                    {a?.tag} <span className="text-subtle">vs</span> {b?.tag}
                  </span>
                  <span className="font-display text-base font-semibold tabular-nums">
                    {m.scoreA}
                    <span className="px-0.5 text-subtle">:</span>
                    {m.scoreB}
                  </span>
                </span>
                <span className="flex justify-between text-xs text-muted">
                  <span>{mapById.get(m.mapId)?.name}</span>
                  <span className="tabular-nums">{formatDate(m.date)}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
