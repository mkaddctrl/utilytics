import { useMemo } from 'react'
import { BarList } from '@/components/charts/BarList'
import { EmptyState } from '@/components/ui/States'
import { useData } from '@/context/DataContext'
import type { UtilityEvent } from '@/types'
import { countBy, positionKindCounts } from '@/utils/analytics'
import { cn, formatClock, formatPercent } from '@/utils/format'
import { EventInspector } from './EventInspector'

interface AnalyzerSidePanelProps {
  events: UtilityEvent[]
  selected: UtilityEvent | null
  onSelect: (id: string | null) => void
  onPickAbility: (abilityId: string) => void
}

export function AnalyzerSidePanel({ events, selected, onSelect, onPickAbility }: AnalyzerSidePanelProps) {
  const { abilityById, agentById, playerById } = useData()

  const summary = useMemo(() => {
    const kinds = positionKindCounts(events)
    const rounds = new Set(events.map((e) => `${e.matchId}:${e.round}`)).size
    const attack = events.filter((e) => e.side === 'attack').length
    const topAbilities = countBy(events, (e) => e.abilityId).slice(0, 5)
    const list = [...events].sort((a, b) => a.matchId.localeCompare(b.matchId) || a.round - b.round || a.time - b.time).slice(0, 80)
    return { kinds, rounds, attack, topAbilities, list }
  }, [events])

  return (
    <div className="flex flex-col gap-5">
      <EventInspector event={selected} onClear={() => onSelect(null)} />

      <section aria-label="Selection summary" className="flex flex-col gap-2">
        <span className="label-caps text-muted">In current filter</span>
        <dl className="grid grid-cols-3 gap-px border border-border bg-border text-xs">
          <Stat label="Events" value={events.length} />
          <Stat label="Rounds" value={summary.rounds} />
          <Stat label="ATK share" value={events.length ? formatPercent(summary.attack / events.length) : '–'} />
        </dl>
        <p className="text-[11px] leading-relaxed text-subtle">
          {summary.kinds.cast} cast · {summary.kinds.landing} landing · {summary.kinds.unknown} unknown positions
        </p>
      </section>

      <section aria-label="Top abilities" className="flex flex-col gap-2">
        <span className="label-caps text-muted">Top abilities</span>
        {summary.topAbilities.length ? (
          <BarList
            items={summary.topAbilities.map((a) => {
              const ab = abilityById.get(a.key)
              return { key: a.key, label: ab?.name ?? a.key, meta: agentById.get(ab?.agentId ?? '')?.name, value: a.count }
            })}
            onSelect={onPickAbility}
          />
        ) : (
          <p className="text-xs text-muted">No abilities match.</p>
        )}
      </section>

      <section aria-label="Event list" className="flex min-h-0 flex-col gap-2">
        <span className="label-caps text-muted">
          Events {events.length > summary.list.length && <span className="normal-case text-subtle">· first {summary.list.length}</span>}
        </span>
        {summary.list.length === 0 ? (
          <EmptyState title="No events" description="Loosen the filters to see utility usage." className="py-6" />
        ) : (
          <ul className="flex max-h-80 flex-col overflow-auto border border-border">
            {summary.list.map((e) => {
              const active = selected?.id === e.id
              return (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(active ? null : e.id)}
                    aria-pressed={active}
                    className={cn(
                      'flex w-full items-center gap-2 border-b border-border px-2.5 py-1.5 text-left text-xs transition-colors last:border-b-0',
                      active ? 'bg-panel-raised' : 'hover:bg-panel-raised/60',
                    )}
                  >
                    <span className={cn('size-1.5 shrink-0', e.side === 'attack' ? 'bg-accent' : 'bg-defense')} />
                    <span className="w-7 shrink-0 tabular-nums text-subtle">R{e.round}</span>
                    <span className="min-w-0 flex-1 truncate text-foreground">{abilityById.get(e.abilityId)?.name}</span>
                    <span className="truncate text-muted">{playerById.get(e.playerId)?.handle}</span>
                    <span className="w-9 shrink-0 text-right tabular-nums text-subtle">{formatClock(e.time)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col gap-0.5 bg-panel px-2 py-1.5">
      <dt className="text-subtle">{label}</dt>
      <dd className="font-display text-lg leading-tight font-semibold tabular-nums">{value}</dd>
    </div>
  )
}
