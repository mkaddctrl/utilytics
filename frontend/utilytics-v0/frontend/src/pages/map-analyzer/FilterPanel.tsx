import { useMemo } from 'react'
import { RotateCcw } from 'lucide-react'
import { Segmented, Select, type Option } from '@/components/ui/Controls'
import { RoundSelector } from '@/components/map/RoundSelector'
import { useData } from '@/context/DataContext'
import type { UtilityEvent } from '@/types'
import { formatDate } from '@/utils/format'
import type { MapAnalyzerState } from './useMapFilters'
import type { useMapFilters } from './useMapFilters'

interface FilterPanelProps {
  state: MapAnalyzerState
  update: ReturnType<typeof useMapFilters>['update']
  reset: () => void
  mapEvents: UtilityEvent[]
  roundActivity: Map<number, number>
}

export function FilterPanel({ state, update, reset, mapEvents, roundActivity }: FilterPanelProps) {
  const { dataset, teamById, agentById, playerById } = useData()

  const options = useMemo(() => {
    const mapMatches = dataset.matches.filter((m) => m.mapId === state.mapId)
    const teamIds = new Set(mapMatches.flatMap((m) => [m.teamAId, m.teamBId]))
    const teamScoped = state.teamId === 'all' ? mapEvents : mapEvents.filter((e) => e.teamId === state.teamId)
    const count = (key: (e: UtilityEvent) => string) => {
      const c = new Map<string, number>()
      for (const e of teamScoped) c.set(key(e), (c.get(key(e)) ?? 0) + 1)
      return c
    }
    const agentCounts = count((e) => e.agentId)
    const playerCounts = count((e) => e.playerId)
    const abilityCounts = count((e) => e.abilityId)

    const teams: Option[] = [
      { value: 'all', label: 'All teams' },
      ...dataset.teams
        .filter((t) => teamIds.has(t.id))
        .map((t) => ({ value: t.id, label: t.name, hint: t.tag })),
    ]
    const agents: Option[] = [
      { value: 'all', label: 'All agents' },
      ...[...agentCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([id, n]) => ({ value: id, label: agentById.get(id)?.name ?? id, hint: `${n}` })),
    ]
    const agent = state.agentId !== 'all' ? agentById.get(state.agentId) : undefined
    const abilities: Option[] = [
      { value: 'all', label: agent ? 'All abilities' : 'Select an agent first' },
      ...(agent?.abilities ?? []).map((a) => ({
        value: a.id,
        label: `${a.slot} · ${a.name}`,
        hint: `${abilityCounts.get(a.id) ?? 0}`,
      })),
    ]
    const players: Option[] = [
      { value: 'all', label: 'All players' },
      ...[...playerCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([id, n]) => {
          const p = playerById.get(id)
          return { value: id, label: p?.handle ?? id, hint: `${teamById.get(p?.teamId ?? '')?.tag} · ${n}` }
        }),
    ]
    const matches: Option[] = [
      { value: 'all', label: 'All matches' },
      ...mapMatches
        .filter((m) => state.teamId === 'all' || m.teamAId === state.teamId || m.teamBId === state.teamId)
        .map((m) => ({
          value: m.id,
          label: `${teamById.get(m.teamAId)?.tag} ${m.scoreA}–${m.scoreB} ${teamById.get(m.teamBId)?.tag}`,
          hint: formatDate(m.date),
        })),
    ]
    return { teams, agents, abilities, players, matches, hasAgent: Boolean(agent) }
  }, [dataset, state.mapId, state.teamId, state.agentId, mapEvents, teamById, agentById, playerById])

  const maxRound = useMemo(() => {
    const scoped = dataset.matches.filter(
      (m) => m.mapId === state.mapId && (state.matchId === 'all' || m.id === state.matchId),
    )
    return Math.max(13, ...scoped.map((m) => m.rounds.length))
  }, [dataset.matches, state.mapId, state.matchId])

  const activeCount = [state.teamId, state.agentId, state.abilityId, state.playerId, state.matchId].filter((v) => v !== 'all').length +
    (state.side !== 'all' ? 1 : 0) + (state.rounds.length ? 1 : 0)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="label-caps text-foreground">
          Filters {activeCount > 0 && <span className="text-accent">· {activeCount}</span>}
        </span>
        <button
          type="button"
          onClick={reset}
          disabled={activeCount === 0}
          className="flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-foreground disabled:opacity-40 disabled:hover:text-muted"
        >
          <RotateCcw aria-hidden className="size-3" /> Reset
        </button>
      </div>

      <Select
        label="Team"
        value={state.teamId}
        options={options.teams}
        onChange={(v) => update({ team: v, agent: null, ability: null, player: null, match: null, event: null })}
      />
      <Segmented
        label="Side"
        size="sm"
        value={state.side}
        onChange={(v) => update({ side: v, event: null })}
        options={[
          { value: 'all', label: 'Both' },
          { value: 'attack', label: 'Attacking' },
          { value: 'defense', label: 'Defending' },
        ]}
      />
      <Select
        label="Agent"
        value={state.agentId}
        options={options.agents}
        onChange={(v) => update({ agent: v, ability: null, event: null })}
      />
      <Select
        label="Ability"
        value={state.abilityId}
        options={options.abilities}
        disabled={!options.hasAgent}
        onChange={(v) => update({ ability: v, event: null })}
      />
      <Select label="Player" value={state.playerId} options={options.players} onChange={(v) => update({ player: v, event: null })} />
      <Select
        label="Match"
        value={state.matchId}
        options={options.matches}
        onChange={(v) => update({ match: v, rounds: null, event: null })}
      />
      <RoundSelector
        maxRound={maxRound}
        selected={state.rounds}
        activity={roundActivity}
        onChange={(rounds) => update({ rounds: rounds.join(','), event: null })}
      />
    </div>
  )
}
