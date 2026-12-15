import { useMemo } from 'react'
import { Panel } from '@/components/ui/Panel'
import { useData } from '@/context/DataContext'
import type { Match, UtilityEvent } from '@/types'
import { cn } from '@/utils/format'

interface RoundTimelineProps {
  match: Match
  events: UtilityEvent[]
  selected: number | null
  onSelect: (round: number | null) => void
}

export function RoundTimeline({ match, events, selected, onSelect }: RoundTimelineProps) {
  const { teamById } = useData()
  const counts = useMemo(() => {
    const c = new Map<number, { a: number; b: number }>()
    for (const r of match.rounds) c.set(r.number, { a: 0, b: 0 })
    for (const e of events) {
      const row = c.get(e.round)
      if (row) row[e.teamId === match.teamAId ? 'a' : 'b']++
    }
    return c
  }, [match, events])
  const max = Math.max(1, ...[...counts.values()].flatMap((v) => [v.a, v.b]))
  const a = teamById.get(match.teamAId)
  const b = teamById.get(match.teamBId)

  return (
    <Panel title="Round-by-round" subtitle="Utility used per team · select a round for detail">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-4 text-[11px] text-muted">
          <span className="flex items-center gap-1.5"><span className="size-2 bg-foreground/70" /> {a?.tag} utility</span>
          <span className="flex items-center gap-1.5"><span className="size-2 bg-foreground/25" /> {b?.tag} utility</span>
          <span className="flex items-center gap-1.5"><span className="size-2 bg-accent" /> Round winner</span>
        </div>
        <div className="overflow-x-auto pb-1">
          <ol className="flex min-w-max gap-1">
            {match.rounds.map((round) => {
              const c = counts.get(round.number) ?? { a: 0, b: 0 }
              const aWon = round.winnerTeamId === match.teamAId
              const active = selected === round.number
              const winner = teamById.get(round.winnerTeamId)?.tag
              return (
                <li key={round.number} className={cn(round.number === 13 && 'ml-3 border-l border-dashed border-border-strong pl-3')}>
                  <button
                    type="button"
                    onClick={() => onSelect(active ? null : round.number)}
                    aria-pressed={active}
                    aria-label={`Round ${round.number}, won by ${winner}, ${c.a} and ${c.b} utility events`}
                    className={cn(
                      'flex w-9 flex-col items-center gap-1 rounded-sm border px-1 pt-1.5 pb-1 transition-colors',
                      active ? 'border-accent bg-accent-soft' : 'border-border hover:border-border-strong hover:bg-panel-raised',
                    )}
                  >
                    <span aria-hidden className={cn('h-1 w-full', aWon ? 'bg-accent' : 'bg-border')} />
                    <span aria-hidden className="flex h-14 items-end gap-0.5">
                      <span className="w-2 bg-foreground/70" style={{ height: `${(c.a / max) * 100}%` }} />
                      <span className="w-2 bg-foreground/25" style={{ height: `${(c.b / max) * 100}%` }} />
                    </span>
                    <span aria-hidden className={cn('h-1 w-full', !aWon ? 'bg-accent' : 'bg-border')} />
                    <span className="text-[11px] text-muted tabular-nums">{round.number}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
        <p className="text-[11px] text-subtle">
          Top bar marks rounds won by {a?.tag}, bottom bar rounds won by {b?.tag}. Dashed divider = side switch.
        </p>
      </div>
    </Panel>
  )
}
