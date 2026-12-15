import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { useData } from '@/context/DataContext'
import { DemoBadge, EmptyState } from '@/components/ui/States'
import { MatchHeader } from './MatchHeader'
import { MatchList } from './MatchList'
import { PlayerTable } from './PlayerTable'
import { RoundDetail } from './RoundDetail'
import { RoundTimeline } from './RoundTimeline'
import { TeamAbilityBreakdown } from './TeamAbilityBreakdown'

export function MatchAnalysisPage() {
  const { dataset, matchById } = useData()
  const [params, setParams] = useSearchParams()

  const sorted = useMemo(() => [...dataset.matches].sort((a, b) => b.date.localeCompare(a.date)), [dataset.matches])
  const match = matchById.get(params.get('id') ?? '') ?? sorted[0]
  const roundParam = Number(params.get('round'))
  const selectedRound = match && roundParam >= 1 && roundParam <= match.rounds.length ? roundParam : null

  const events = useMemo(() => (match ? dataset.events.filter((e) => e.matchId === match.id) : []), [dataset.events, match])

  const select = (patch: { id?: string; round?: number | null }) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (patch.id) {
          next.set('id', patch.id)
          next.delete('round')
        }
        if (patch.round !== undefined) {
          if (patch.round === null) next.delete('round')
          else next.set('round', String(patch.round))
        }
        return next
      },
      { replace: true },
    )

  if (!match) return <EmptyState title="No matches in dataset" className="m-6" />

  return (
    <div className="grid min-h-full grid-cols-1 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <aside aria-label="Matches" className="border-b border-border bg-panel lg:border-r lg:border-b-0">
        <MatchList matches={sorted} activeId={match.id} onSelect={(id) => select({ id })} />
      </aside>

      <div className="flex min-w-0 flex-col gap-4 p-4 lg:p-6">
        <div className="flex items-start justify-between gap-3">
          <MatchHeader match={match} eventCount={events.length} />
          <DemoBadge className="shrink-0" />
        </div>
        <RoundTimeline match={match} events={events} selected={selectedRound} onSelect={(round) => select({ round })} />
        {selectedRound && <RoundDetail match={match} round={selectedRound} events={events} onClose={() => select({ round: null })} />}
        <PlayerTable match={match} events={events} />
        <TeamAbilityBreakdown match={match} events={events} />
      </div>
    </div>
  )
}
