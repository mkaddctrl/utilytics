import { useCallback, useMemo } from 'react'
import { Flame, MapPin } from 'lucide-react'
import { MapLegend } from '@/components/map/MapLegend'
import { TacticalMap } from '@/components/map/TacticalMap'
import { Segmented } from '@/components/ui/Controls'
import { DemoBadge, EmptyState } from '@/components/ui/States'
import { useData } from '@/context/DataContext'
import { useSettings } from '@/context/SettingsContext'
import type { MapId, UtilityEvent } from '@/types'
import { filterEvents, positionKindCounts } from '@/utils/analytics'
import { formatClock, formatNumber } from '@/utils/format'
import { AnalyzerSidePanel } from './AnalyzerSidePanel'
import { FilterPanel } from './FilterPanel'
import { useMapFilters } from './useMapFilters'

export function MapAnalyzerPage() {
  const index = useData()
  const { dataset, mapById, abilityById, playerById } = index
  const { settings } = useSettings()
  const { state, update, reset } = useMapFilters()
  const map = mapById.get(state.mapId)!

  const mapEvents = useMemo(() => dataset.events.filter((e) => e.mapId === state.mapId), [dataset.events, state.mapId])
  const events = useMemo(() => filterEvents(mapEvents, state), [mapEvents, state])

  const roundActivity = useMemo(() => {
    const withoutRounds = filterEvents(mapEvents, { ...state, rounds: [] })
    const counts = new Map<number, number>()
    for (const e of withoutRounds) counts.set(e.round, (counts.get(e.round) ?? 0) + 1)
    return counts
  }, [mapEvents, state])

  const selected = useMemo(() => events.find((e) => e.id === state.selectedId) ?? null, [events, state.selectedId])
  const kindCounts = useMemo(() => positionKindCounts(events), [events])
  const heatKinds = useMemo(() => [state.heatKind], [state.heatKind])

  const describe = useCallback(
    (e: UtilityEvent) =>
      `${abilityById.get(e.abilityId)?.name} by ${playerById.get(e.playerId)?.handle}, round ${e.round}, ${formatClock(e.time)}, ${e.side === 'attack' ? 'attacking' : 'defending'}`,
    [abilityById, playerById],
  )

  const onSelect = useCallback((id: string | null) => update({ event: id }), [update])
  const onPickAbility = useCallback(
    (abilityId: string) => update({ agent: abilityById.get(abilityId)?.agentId ?? null, ability: abilityId, event: null }),
    [abilityById, update],
  )

  return (
    <div className="grid min-h-full grid-cols-1 lg:grid-cols-[17rem_minmax(0,1fr)] 2xl:grid-cols-[17rem_minmax(0,1fr)_22rem]">
      <aside aria-label="Map filters" className="border-b border-border bg-panel p-4 lg:border-r lg:border-b-0">
        <FilterPanel state={state} update={update} reset={reset} mapEvents={mapEvents} roundActivity={roundActivity} />
      </aside>

      <section aria-label="Tactical map workspace" className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-2.5">
          <Segmented<MapId>
            value={state.mapId}
            onChange={(v) => update({ map: v, match: null, rounds: null, event: null, agent: null, ability: null })}
            options={dataset.maps.map((m) => ({ value: m.id, label: m.name }))}
            size="sm"
            className="min-w-[20rem]"
          />
          <div className="ml-auto flex flex-wrap items-center gap-3">
            {state.view === 'heatmap' && (
              <Segmented
                value={state.heatKind}
                onChange={(v) => update({ heat: v === 'landing' ? null : v })}
                options={[
                  { value: 'landing', label: 'Landing' },
                  { value: 'cast', label: 'Cast' },
                ]}
                size="sm"
              />
            )}
            <Segmented
              value={state.view}
              onChange={(v) => update({ view: v, event: null })}
              options={[
                { value: 'markers', label: 'Markers', icon: <MapPin aria-hidden className="size-3.5" /> },
                { value: 'heatmap', label: 'Heatmap', icon: <Flame aria-hidden className="size-3.5" /> },
              ]}
              size="sm"
            />
          </div>
        </div>

        <div className="relative flex flex-1 items-center justify-center bg-background p-3 md:p-5">
          <div className="relative aspect-square w-full max-w-[min(100%,calc(100vh-9.5rem))] border border-border">
            <TacticalMap
              map={map}
              events={events}
              view={state.view}
              heatKinds={heatKinds}
              selectedId={selected?.id ?? null}
              onSelect={onSelect}
              markerScale={settings.markerScale}
              showTrajectories={settings.showTrajectories}
              showLabels={settings.showAreaLabels}
              heatIntensity={settings.heatmapIntensity}
              describeEvent={describe}
            />
            <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1">
              <span className="font-display text-3xl leading-none font-bold tracking-wide uppercase">{map.name}</span>
              <span className="text-xs text-muted">
                {formatNumber(events.length)} events
                {state.view === 'heatmap' && ` · ${state.heatKind} positions only`}
              </span>
            </div>
            <div className="absolute top-3 right-3">
              <DemoBadge />
            </div>
            <div className="absolute bottom-7 left-3">
              <MapLegend view={state.view} counts={kindCounts} />
            </div>
            {events.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                <EmptyState
                  title="No utility matches these filters"
                  description="Try another round range, side or player."
                  action={
                    <button type="button" onClick={reset} className="mt-2 rounded-sm border border-border-strong px-3 py-1.5 text-xs hover:border-accent hover:text-accent">
                      Reset filters
                    </button>
                  }
                  className="border border-border bg-panel"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <aside aria-label="Event details" className="border-t border-border bg-panel p-4 lg:col-span-2 2xl:col-span-1 2xl:border-t-0 2xl:border-l">
        <AnalyzerSidePanel events={events} selected={selected} onSelect={onSelect} onPickAbility={onPickAbility} />
      </aside>
    </div>
  )
}
