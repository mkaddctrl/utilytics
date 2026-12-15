import { useMemo, useState } from 'react'
import { useData } from '@/context/DataContext'
import { Segmented } from '@/components/ui/Controls'
import { DemoNotice } from '@/components/ui/States'
import { StatCard, StatStrip } from '@/components/ui/StatCard'
import type { MapId } from '@/types'
import { landingCoverage } from '@/utils/analytics'
import { formatNumber, formatPercent } from '@/utils/format'
import { ActivityFeed } from './ActivityFeed'
import { MapQuickAccess } from './MapQuickAccess'
import { RecentMatches } from './RecentMatches'
import { UsageCharts } from './UsageCharts'
import { UsageLeaders } from './UsageLeaders'

export function DashboardPage() {
  const { dataset } = useData()
  const [mapFilter, setMapFilter] = useState<MapId | 'all'>('all')

  const scoped = useMemo(() => {
    const matches = dataset.matches.filter((m) => mapFilter === 'all' || m.mapId === mapFilter)
    const events = dataset.events.filter((e) => mapFilter === 'all' || e.mapId === mapFilter)
    const rounds = matches.reduce((sum, m) => sum + m.rounds.length, 0)
    return { matches, events, rounds }
  }, [dataset, mapFilter])

  return (
    <div className="flex flex-col gap-4 p-4 lg:p-6">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <DemoNotice>
          Fictional teams, players and match results generated for demonstration. No real competitive data is shown.
        </DemoNotice>
        <Segmented<MapId | 'all'>
          value={mapFilter}
          onChange={setMapFilter}
          size="sm"
          options={[{ value: 'all', label: 'All maps' }, ...dataset.maps.map((m) => ({ value: m.id, label: m.name }))]}
          className="xl:min-w-[30rem]"
        />
      </div>

      <StatStrip className="grid-cols-2 lg:grid-cols-4">
        <StatCard label="Matches analyzed" value={scoped.matches.length} detail={`${new Set(scoped.matches.flatMap((m) => [m.teamAId, m.teamBId])).size} teams scouted`} />
        <StatCard label="Rounds parsed" value={formatNumber(scoped.rounds)} detail={`${(scoped.rounds / Math.max(1, scoped.matches.length)).toFixed(1)} per match`} />
        <StatCard
          label="Utility events"
          value={formatNumber(scoped.events.length)}
          detail={`${(scoped.events.length / Math.max(1, scoped.rounds)).toFixed(1)} per round`}
          accent
        />
        <StatCard
          label="Landing coverage"
          value={formatPercent(landingCoverage(scoped.events))}
          detail="Events with a known landing point"
        />
      </StatStrip>

      <MapQuickAccess />

      <UsageCharts events={scoped.events} matches={scoped.matches} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <UsageLeaders events={scoped.events} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <RecentMatches matches={scoped.matches} className="xl:col-span-2" />
        <ActivityFeed />
      </div>
    </div>
  )
}
