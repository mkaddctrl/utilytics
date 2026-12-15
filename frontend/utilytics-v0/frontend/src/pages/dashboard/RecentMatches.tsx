import { useMemo } from 'react'
import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { Panel } from '@/components/ui/Panel'
import { useData } from '@/context/DataContext'
import type { Match } from '@/types'
import { cn, formatDate } from '@/utils/format'

export function RecentMatches({ matches, className }: { matches: Match[]; className?: string }) {
  const { teamById, mapById, dataset } = useData()
  const rows = useMemo(() => {
    const counts = new Map<string, number>()
    for (const e of dataset.events) counts.set(e.matchId, (counts.get(e.matchId) ?? 0) + 1)
    return [...matches].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map((m) => ({ match: m, events: counts.get(m.id) ?? 0 }))
  }, [matches, dataset.events])

  return (
    <Panel title="Recent analyzed matches" subtitle={`${matches.length} total`} className={className} bodyClassName="p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-sm">
          <thead>
            <tr className="label-caps border-b border-border text-left text-subtle">
              <th scope="col" className="px-4 py-2 font-semibold">Date</th>
              <th scope="col" className="px-4 py-2 font-semibold">Match</th>
              <th scope="col" className="px-4 py-2 font-semibold">Map</th>
              <th scope="col" className="px-4 py-2 font-semibold">Event</th>
              <th scope="col" className="px-4 py-2 text-right font-semibold">Utility</th>
              <th scope="col"><span className="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ match: m, events }) => {
              const a = teamById.get(m.teamAId)
              const b = teamById.get(m.teamBId)
              return (
                <tr key={m.id} className="group border-b border-border transition-colors last:border-b-0 hover:bg-panel-raised">
                  <td className="px-4 py-2.5 whitespace-nowrap text-muted tabular-nums">{formatDate(m.date)}</td>
                  <td className="px-4 py-2.5">
                    <Link to={`/matches?id=${m.id}`} className="flex items-center gap-2 whitespace-nowrap after:absolute after:inset-0 focus:outline-none">
                      <span className={cn(m.scoreA > m.scoreB ? 'text-foreground' : 'text-muted')}>{a?.tag}</span>
                      <span className="font-display text-base font-semibold tabular-nums">
                        <span className={m.scoreA > m.scoreB ? 'text-accent' : 'text-muted'}>{m.scoreA}</span>
                        <span className="px-1 text-subtle">:</span>
                        <span className={m.scoreB > m.scoreA ? 'text-accent' : 'text-muted'}>{m.scoreB}</span>
                      </span>
                      <span className={cn(m.scoreB > m.scoreA ? 'text-foreground' : 'text-muted')}>{b?.tag}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-foreground">{mapById.get(m.mapId)?.name}</td>
                  <td className="max-w-48 truncate px-4 py-2.5 text-muted">{m.event}</td>
                  <td className="px-4 py-2.5 text-right text-muted tabular-nums">{events}</td>
                  <td className="relative pr-3 text-subtle">
                    <ChevronRight aria-hidden className="size-4 group-hover:text-accent" />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}
