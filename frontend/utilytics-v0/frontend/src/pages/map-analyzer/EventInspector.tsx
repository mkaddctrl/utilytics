import { Link } from 'react-router'
import { ArrowUpRight, MousePointerClick, X } from 'lucide-react'
import { useData } from '@/context/DataContext'
import { KIND_LABELS, KindGlyph } from '@/components/map/MapLegend'
import { SideTag } from '@/components/ui/States'
import type { PositionKind, UtilityEvent } from '@/types'
import { formatClock, formatDate } from '@/utils/format'

const KIND_COLOR: Record<PositionKind, string> = {
  cast: 'text-foreground',
  landing: 'text-foreground',
  unknown: 'text-muted',
}

export function EventInspector({ event, onClear }: { event: UtilityEvent | null; onClear: () => void }) {
  const { agentById, abilityById, playerById, teamById, matchById, mapById } = useData()

  if (!event) {
    return (
      <div className="flex items-start gap-3 border border-dashed border-border-strong px-3 py-3 text-xs leading-relaxed text-muted">
        <MousePointerClick aria-hidden className="mt-0.5 size-4 shrink-0 text-subtle" />
        <p className="text-pretty">Select a marker on the map, or an event from the list below, to inspect where it was cast and where it landed.</p>
      </div>
    )
  }

  const agent = agentById.get(event.agentId)
  const ability = abilityById.get(event.abilityId)
  const player = playerById.get(event.playerId)
  const team = teamById.get(event.teamId)
  const match = matchById.get(event.matchId)
  const zone = mapById.get(event.mapId)?.zones.find((z) => z.id === event.zoneId)
  const opponentId = match && (match.teamAId === event.teamId ? match.teamBId : match.teamAId)
  const missing = (['cast', 'landing'] as PositionKind[]).filter((k) => !event.positions.some((p) => p.kind === k))

  return (
    <article aria-label="Selected utility event" className="flex flex-col gap-3 border border-border-strong bg-panel-raised p-3">
      <header className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <SideTag side={event.side} />
            <span className="label-caps text-muted">
              {ability?.slot} · {ability?.category}
            </span>
          </div>
          <h3 className="font-display text-xl leading-tight font-semibold">{ability?.name}</h3>
          <p className="text-xs text-muted">
            {agent?.name} · <span className="text-foreground">{player?.handle}</span> ({team?.tag})
          </p>
        </div>
        <button type="button" onClick={onClear} aria-label="Clear selection" className="rounded-sm p-1 text-muted hover:bg-border hover:text-foreground">
          <X className="size-4" />
        </button>
      </header>

      <dl className="grid grid-cols-3 gap-px border border-border bg-border text-xs">
        {[
          ['Round', event.round],
          ['Clock', formatClock(event.time)],
          ['Elapsed', `${event.time}s`],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col gap-0.5 bg-panel px-2 py-1.5">
            <dt className="text-subtle">{k}</dt>
            <dd className="font-display text-base font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-1.5">
        <span className="label-caps text-muted">Recorded positions</span>
        <ul className="flex flex-col gap-1">
          {event.positions.map((p) => (
            <li key={p.kind} className="flex items-center gap-2 text-xs">
              <KindGlyph kind={p.kind} className={KIND_COLOR[p.kind]} />
              <span className={KIND_COLOR[p.kind]}>{KIND_LABELS[p.kind].label}</span>
              <span className="ml-auto font-mono text-[11px] text-subtle tabular-nums">
                {p.point.x.toFixed(3)}, {p.point.y.toFixed(3)}
              </span>
            </li>
          ))}
        </ul>
        {missing.length > 0 && !event.positions.some((p) => p.kind === 'unknown') && (
          <p className="text-[11px] text-subtle">Not recorded: {missing.map((k) => KIND_LABELS[k].label.toLowerCase()).join(', ')}.</p>
        )}
        {event.positions.some((p) => p.kind === 'unknown') && (
          <p className="text-[11px] leading-relaxed text-subtle">
            Source data does not say whether this point is the cast or the landing location, so it is not used in cast or landing heatmaps.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1 border-t border-border pt-2 text-xs text-muted">
        {zone && (
          <p>
            Pattern zone: <span className="text-foreground">{zone.label}</span>
          </p>
        )}
        {match && (
          <p>
            vs {teamById.get(opponentId ?? '')?.name} · {match.event} · {formatDate(match.date)}
          </p>
        )}
      </div>

      <Link
        to={`/matches?id=${event.matchId}&round=${event.round}`}
        className="flex h-8 items-center justify-center gap-1.5 rounded-sm border border-border-strong text-xs text-foreground transition-colors hover:border-accent hover:text-accent"
      >
        Open round {event.round} in Match Analysis <ArrowUpRight aria-hidden className="size-3.5" />
      </Link>
    </article>
  )
}
