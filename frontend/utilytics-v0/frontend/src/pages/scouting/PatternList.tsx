import { Link } from 'react-router'
import { Panel } from '@/components/ui/Panel'
import { EmptyState } from '@/components/ui/States'
import { useData } from '@/context/DataContext'
import { confidenceLabel, type Pattern } from '@/utils/analytics'
import { cn, formatClock, formatPercent } from '@/utils/format'

const CONFIDENCE_STYLE = {
  High: 'border-accent/60 bg-accent-soft text-accent',
  Medium: 'border-border-strong text-foreground',
  Low: 'border-border text-subtle',
} as const

export function PatternList({ patterns, teamId }: { patterns: Pattern[]; teamId: string }) {
  const { matchById, teamById } = useData()

  return (
    <Panel title="Repeated utility setups" subtitle="Zones this team returns to, ranked by repetition rate" bodyClassName="p-0">
      {patterns.length === 0 ? (
        <EmptyState title="No repeated setups detected" description="Not enough rounds on this side to identify a pattern." />
      ) : (
        <ol className="flex flex-col">
          {patterns.map((p) => {
            const confidence = confidenceLabel(p.sampleRounds, p.rate)
            return (
              <li key={p.id} className="flex flex-col gap-2.5 border-b border-border px-4 py-3.5 last:border-b-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-sm font-semibold text-foreground">{p.zoneLabel}</h3>
                    <p className="text-xs text-muted">
                      {p.topAbility} · mostly {p.topPlayer} · avg {formatClock(p.avgTime)}
                    </p>
                  </div>
                  <span className={cn('label-caps rounded-sm border px-1.5 py-0.5', CONFIDENCE_STYLE[confidence])}>{confidence} confidence</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-1.5 flex-1 bg-border" aria-hidden>
                    <div className="h-full bg-accent" style={{ width: `${Math.min(1, p.rate) * 100}%` }} />
                  </div>
                  <span className="w-44 shrink-0 text-right text-xs text-muted tabular-nums">
                    <span className="font-semibold text-foreground">{formatPercent(p.rate)}</span> · {p.roundsWithPattern}/{p.sampleRounds} rounds
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <span className="mr-1 text-[11px] text-subtle">Evidence:</span>
                  {p.roundRefs.slice(0, 12).map((ref) => {
                    const m = matchById.get(ref.matchId)
                    const opp = m && teamById.get(m.teamAId === teamId ? m.teamBId : m.teamAId)?.tag
                    return (
                      <Link
                        key={`${ref.matchId}-${ref.round}`}
                        to={`/matches?id=${ref.matchId}&round=${ref.round}`}
                        className="rounded-sm border border-border px-1.5 py-0.5 text-[11px] text-muted tabular-nums transition-colors hover:border-accent hover:text-accent"
                      >
                        {opp} R{ref.round}
                      </Link>
                    )
                  })}
                  {p.roundRefs.length > 12 && <span className="text-[11px] text-subtle">+{p.roundRefs.length - 12}</span>}
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </Panel>
  )
}
