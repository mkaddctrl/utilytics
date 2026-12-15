import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { BarList } from '@/components/charts/BarList'
import { Panel } from '@/components/ui/Panel'
import { useData } from '@/context/DataContext'
import type { UtilityEvent } from '@/types'
import { countBy } from '@/utils/analytics'

export function UsageLeaders({ events }: { events: UtilityEvent[] }) {
  const { agentById, abilityById, playerById, teamById } = useData()
  const navigate = useNavigate()

  const { agents, abilities, players } = useMemo(
    () => ({
      agents: countBy(events, (e) => e.agentId).slice(0, 7),
      abilities: countBy(events, (e) => e.abilityId).slice(0, 7),
      players: countBy(events, (e) => e.playerId).slice(0, 7),
    }),
    [events],
  )

  return (
    <>
      <Panel title="Most-used agents" subtitle="Click to analyze">
        <BarList
          items={agents.map((a) => ({ key: a.key, label: agentById.get(a.key)?.name, meta: agentById.get(a.key)?.role, value: a.count }))}
          onSelect={(id) => navigate(`/map?agent=${id}`)}
        />
      </Panel>
      <Panel title="Most-used abilities" subtitle="Click to analyze">
        <BarList
          items={abilities.map((a) => {
            const ab = abilityById.get(a.key)
            return { key: a.key, label: ab?.name, meta: `${agentById.get(ab?.agentId ?? '')?.name} · ${ab?.slot}`, value: a.count }
          })}
          onSelect={(id) => navigate(`/map?agent=${abilityById.get(id)?.agentId}&ability=${id}`)}
        />
      </Panel>
      <Panel title="Highest utility volume" subtitle="Players">
        <BarList
          tone="neutral"
          items={players.map((p) => {
            const player = playerById.get(p.key)
            return { key: p.key, label: player?.handle, meta: `${teamById.get(player?.teamId ?? '')?.tag} · ${player?.role}`, value: p.count }
          })}
          onSelect={(id) => navigate(`/map?team=${playerById.get(id)?.teamId}&player=${id}`)}
        />
      </Panel>
    </>
  )
}
