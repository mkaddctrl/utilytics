import { useMemo } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight, X } from 'lucide-react'
import { TacticalMap } from '@/components/map/TacticalMap'
import { Panel } from '@/components/ui/Panel'
import { SideTag } from '@/components/ui/States'
import { useData } from '@/context/DataContext'
import type { Match, UtilityEvent } from '@/types'
import { formatClock } from '@/utils/format'

interface RoundDetailProps {
  match: Match
  round: number
  events: UtilityEvent[]
  onClose: () => void
}

export function RoundDetail({ match, round, events, onClose }: RoundDetailProps) {
  const { teamById, mapById, abilityById, playerById, agentById } = useData()
  const info = match.rounds.find((r) => r.number === round)!
  const roundEvents = useMemo(() => events.filter((e) => e.round === round).sort((a, b) => a.time - b.time), [events, round])
  const map = mapById.get(match.mapId)!

  return (
    <Panel
      title={`Round ${round}`}
      subtitle={`Won by ${teamById.get(info.winnerTeamId)?.name} · ${info.economy} buy${info.plantSite ? ` · plant ${info.plantSite}` : ''}`}
      actions={
        <div className="flex items-center gap-3">
          <Link
            to={`/map?map=${match.mapId}&match=${match.id}&rounds=${round}`}
            className="flex items-center gap-1 text-xs text-muted hover:text-accent"
          >
            Map Analyzer <ArrowUpRight aria-hidden className="size-3.5" />
          </Link>
          <button type="button" onClick={onClose} aria-label="Close round detail" className="rounded-sm p-1 text-muted hover:bg-border hover:text-foreground">
            <X className="size-4" />
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="aspect-square border border-border">
          <TacticalMap map={map} events={roundEvents} view="markers" compact showLabels={false} />
        </div>
        <ol className="flex max-h-72 flex-col overflow-auto border border-border">
          {roundEvents.length === 0 && <li className="p-4 text-sm text-muted">No utility recorded this round.</li>}
          {roundEvents.map((e) => {
            const ability = abilityById.get(e.abilityId)
            return (
              <li key={e.id} className="flex items-center gap-3 border-b border-border px-3 py-2 text-sm last:border-b-0">
                <span className="w-10 shrink-0 text-xs text-muted tabular-nums">{formatClock(e.time)}</span>
                <SideTag side={e.side} />
                <span className="min-w-0 flex-1 truncate">
                  <span className="text-foreground">{ability?.name}</span>{' '}
                  <span className="text-xs text-subtle">{agentById.get(e.agentId)?.name}</span>
                </span>
                <span className="truncate text-xs text-muted">
                  {playerById.get(e.playerId)?.handle} · {teamById.get(e.teamId)?.tag}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </Panel>
  )
}
