import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { TacticalMap } from '@/components/map/TacticalMap'
import { BarList } from '@/components/charts/BarList'
import { Segmented, Select } from '@/components/ui/Controls'
import { Panel } from '@/components/ui/Panel'
import { StatCard, StatStrip } from '@/components/ui/StatCard'
import { DemoNotice, EmptyState } from '@/components/ui/States'
import { useData } from '@/context/DataContext'
import type { MapId, Side } from '@/types'
import { countBy, detectPatterns, roundsPlayed } from '@/utils/analytics'
import { formatPercent } from '@/utils/format'
import { PatternList } from './PatternList'

const LANDING = ['landing' as const]

export function ScoutingPage() {
  const index = useData()
  const { dataset, mapById, agentById, abilityById, playerById } = index
  const [params, setParams] = useSearchParams()

  const teamId = dataset.teams.some((t) => t.id === params.get('team')) ? params.get('team')! : dataset.teams[0].id
  const team = index.teamById.get(teamId)!
  const teamMaps = useMemo(
    () => dataset.maps.filter((m) => dataset.matches.some((x) => x.mapId === m.id && (x.teamAId === teamId || x.teamBId === teamId))),
    [dataset, teamId],
  )
  const mapParam = params.get('map') as MapId | null
  const mapId: MapId = mapParam && teamMaps.some((m) => m.id === mapParam) ? mapParam : (teamMaps[0]?.id ?? dataset.maps[0].id)
  const sideParam = params.get('side')
  const side: Side = sideParam === 'defense' ? 'defense' : 'attack'

  const set = (patch: Record<string, string | null>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(patch)) {
          if (v === null) next.delete(k)
          else next.set(k, v)
        }
        return next
      },
      { replace: true },
    )

  const data = useMemo(() => {
    const events = dataset.events.filter((e) => e.teamId === teamId && e.mapId === mapId)
    const sideEvents = events.filter((e) => e.side === side)
    const matches = dataset.matches.filter((m) => m.mapId === mapId && (m.teamAId === teamId || m.teamBId === teamId))
    const wins = matches.filter((m) => (m.teamAId === teamId ? m.scoreA > m.scoreB : m.scoreB > m.scoreA)).length
    const sideRounds = roundsPlayed(index, teamId, side, mapId)
    const sideWins = matches.reduce(
      (n, m) => n + m.rounds.filter((r) => (r.attackingTeamId === teamId) === (side === 'attack') && r.winnerTeamId === teamId).length,
      0,
    )
    const patterns = detectPatterns(index, teamId, mapId).filter((p) => p.side === side)
    return {
      sideEvents,
      matches,
      wins,
      sideRounds,
      sideWins,
      patterns,
      abilities: countBy(sideEvents, (e) => e.abilityId).slice(0, 6),
      players: countBy(sideEvents, (e) => e.playerId),
    }
  }, [dataset, index, teamId, mapId, side])

  const composition = team.compositions[mapId] ?? []

  return (
    <div className="flex flex-col gap-4 p-4 lg:p-6">
      <DemoNotice>
        Patterns are computed from the fictional demo dataset. Confidence reflects sample size and repetition rate, not real-world outcomes.
      </DemoNotice>

      <div className="flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1">
          <span className="label-caps text-muted">Scouting report · {team.region}</span>
          <h2 className="font-display text-4xl leading-none font-bold uppercase">{team.name}</h2>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[14rem_auto_auto] sm:items-end">
          <Select
            label="Team"
            value={teamId}
            options={dataset.teams.map((t) => ({ value: t.id, label: t.name, hint: t.tag }))}
            onChange={(v) => set({ team: v, map: null })}
          />
          <Segmented<MapId>
            label="Map"
            size="sm"
            value={mapId}
            onChange={(v) => set({ map: v })}
            options={teamMaps.map((m) => ({ value: m.id, label: m.name }))}
          />
          <Segmented<Side>
            label="Side"
            size="sm"
            value={side}
            onChange={(v) => set({ side: v === 'attack' ? null : v })}
            options={[
              { value: 'attack', label: 'Attack' },
              { value: 'defense', label: 'Defense' },
            ]}
          />
        </div>
      </div>

      {data.matches.length === 0 ? (
        <EmptyState title="No matches for this team on this map" />
      ) : (
        <>
          <StatStrip className="grid-cols-2 lg:grid-cols-4">
            <StatCard label="Maps played" value={data.matches.length} detail={`${data.wins} won`} />
            <StatCard
              label={`${side === 'attack' ? 'Attack' : 'Defense'} round win`}
              value={formatPercent(data.sideWins / Math.max(1, data.sideRounds))}
              detail={`${data.sideWins} of ${data.sideRounds} rounds`}
            />
            <StatCard label="Utility per round" value={(data.sideEvents.length / Math.max(1, data.sideRounds)).toFixed(1)} detail={`${data.sideEvents.length} events`} />
            <StatCard label="Repeated setups" value={data.patterns.length} detail="Detected zones" accent />
          </StatStrip>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
            <PatternList patterns={data.patterns} teamId={teamId} />
            <Panel
              title="Landing density"
              subtitle={`${mapById.get(mapId)?.name} · ${side}`}
              actions={
                <Link to={`/map?map=${mapId}&team=${teamId}&side=${side}&view=heatmap`} className="flex items-center gap-1 text-xs text-muted hover:text-accent">
                  Analyze <ArrowUpRight aria-hidden className="size-3.5" />
                </Link>
              }
            >
              <div className="aspect-square border border-border">
                <TacticalMap map={mapById.get(mapId)!} events={data.sideEvents} view="heatmap" heatKinds={LANDING} compact />
              </div>
            </Panel>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Panel title="Composition" subtitle={mapById.get(mapId)?.name}>
              <ul className="flex flex-col">
                {composition.map((agentId, i) => {
                  const agent = agentById.get(agentId)
                  const player = dataset.players.filter((p) => p.teamId === teamId)[i]
                  return (
                    <li key={`${agentId}-${i}`} className="flex items-center justify-between border-b border-border py-2 text-sm last:border-b-0">
                      <span className="text-foreground">{agent?.name}</span>
                      <span className="text-xs text-muted">
                        {player?.handle} · {agent?.role}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </Panel>
            <Panel title="Signature utility" subtitle={`${side} side`}>
              <BarList
                items={data.abilities.map((a) => {
                  const ab = abilityById.get(a.key)
                  return { key: a.key, label: ab?.name, meta: agentById.get(ab?.agentId ?? '')?.name, value: a.count }
                })}
              />
            </Panel>
            <Panel title="Utility by player" subtitle={`${side} side`}>
              <BarList
                tone="neutral"
                items={data.players.map((p) => ({
                  key: p.key,
                  label: playerById.get(p.key)?.handle,
                  meta: playerById.get(p.key)?.role,
                  value: p.count,
                }))}
              />
            </Panel>
          </div>
        </>
      )}
    </div>
  )
}
