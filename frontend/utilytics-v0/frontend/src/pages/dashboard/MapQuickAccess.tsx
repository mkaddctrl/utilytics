import { useMemo } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { Panel } from '@/components/ui/Panel'
import { TacticalMap } from '@/components/map/TacticalMap'
import { useData } from '@/context/DataContext'
import { formatNumber } from '@/utils/format'

const LANDING = ['landing'] as const

export function MapQuickAccess() {
  const { dataset } = useData()
  const byMap = useMemo(() => {
    const groups = new Map(dataset.maps.map((m) => [m.id, [] as typeof dataset.events]))
    for (const e of dataset.events) groups.get(e.mapId)?.push(e)
    return groups
  }, [dataset])

  return (
    <Panel
      title="Map Analyzer"
      subtitle="Landing-position density per map"
      actions={
        <Link to="/map" className="flex items-center gap-1 text-xs text-muted transition-colors hover:text-accent">
          Open workspace <ArrowUpRight aria-hidden className="size-3.5" />
        </Link>
      }
      bodyClassName="p-0"
    >
      <ul className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3 lg:grid-cols-5">
        {dataset.maps.map((map) => {
          const events = byMap.get(map.id) ?? []
          const matches = dataset.matches.filter((m) => m.mapId === map.id).length
          return (
            <li key={map.id} className="bg-panel">
              <Link
                to={`/map?map=${map.id}&view=heatmap`}
                className="group flex flex-col gap-2 p-3 transition-colors hover:bg-panel-raised"
                aria-label={`Open ${map.name} in Map Analyzer`}
              >
                <div className="aspect-square overflow-hidden border border-border transition-colors group-hover:border-border-strong">
                  <TacticalMap map={map} events={events} view="heatmap" heatKinds={[...LANDING]} compact />
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-lg leading-none font-semibold tracking-wide uppercase group-hover:text-accent">
                    {map.name}
                  </span>
                  <span className="text-xs text-muted tabular-nums">
                    {matches} {matches === 1 ? 'match' : 'matches'} · {formatNumber(events.length)}
                  </span>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
