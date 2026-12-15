import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { useData } from '@/context/DataContext'
import type { Match } from '@/types'
import { cn, formatDate } from '@/utils/format'

export function MatchHeader({ match, eventCount }: { match: Match; eventCount: number }) {
  const { teamById, mapById } = useData()
  const a = teamById.get(match.teamAId)
  const b = teamById.get(match.teamBId)
  const aWon = match.scoreA > match.scoreB

  return (
    <header className="flex flex-col gap-3">
      <p className="label-caps text-muted">
        {match.event} · {formatDate(match.date)} · {mapById.get(match.mapId)?.name}
      </p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <TeamName name={a?.name} tag={a?.tag} won={aWon} />
        <div className="font-display text-5xl leading-none font-bold tabular-nums">
          <span className={aWon ? 'text-accent' : 'text-muted'}>{match.scoreA}</span>
          <span className="px-2 text-subtle">:</span>
          <span className={!aWon ? 'text-accent' : 'text-muted'}>{match.scoreB}</span>
        </div>
        <TeamName name={b?.name} tag={b?.tag} won={!aWon} />
      </div>
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
        <span>{match.rounds.length} rounds</span>
        <span>{eventCount} utility events</span>
        <span>{(eventCount / match.rounds.length).toFixed(1)} per round</span>
        <Link to={`/map?map=${match.mapId}&match=${match.id}`} className="flex items-center gap-1 text-foreground hover:text-accent">
          Open in Map Analyzer <ArrowUpRight aria-hidden className="size-3.5" />
        </Link>
      </div>
    </header>
  )
}

function TeamName({ name, tag, won }: { name?: string; tag?: string; won: boolean }) {
  return (
    <div className="flex flex-col">
      <span className={cn('font-display text-2xl leading-tight font-semibold uppercase', won ? 'text-foreground' : 'text-muted')}>{name}</span>
      <span className="text-xs text-subtle">
        {tag} {won && <span className="text-accent">· Winner</span>}
      </span>
    </div>
  )
}
