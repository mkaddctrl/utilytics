import { useMemo } from 'react'
import { BarList } from '@/components/charts/BarList'
import { Panel } from '@/components/ui/Panel'
import { useData } from '@/context/DataContext'
import type { Match, UtilityEvent } from '@/types'
import { countBy } from '@/utils/analytics'

export function TeamAbilityBreakdown({ match, events }: { match: Match; events: UtilityEvent[] }) {
  const { teamById, abilityById, agentById } = useData()
  const teams = useMemo(
    () =>
      [match.teamAId, match.teamBId].map((teamId) => {
        const list = events.filter((e) => e.teamId === teamId)
        return {
          team: teamById.get(teamId)!,
          agents: countBy(list, (e) => e.agentId),
          abilities: countBy(list, (e) => e.abilityId).slice(0, 6),
          total: list.length,
        }
      }),
    [match, events, teamById],
  )

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {teams.map(({ team, agents, abilities, total }, i) => (
        <Panel key={team.id} title={team.name} subtitle={`${total} events · ${agents.length} agents`}>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <span className="label-caps text-muted">By agent</span>
              <BarList
                tone={i === 0 ? 'neutral' : 'defense'}
                items={agents.map((a) => ({ key: a.key, label: agentById.get(a.key)?.name, meta: agentById.get(a.key)?.role, value: a.count }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <span className="label-caps text-muted">Top abilities</span>
              <BarList
                items={abilities.map((a) => {
                  const ab = abilityById.get(a.key)
                  return { key: a.key, label: ab?.name, meta: ab?.slot, value: a.count }
                })}
              />
            </div>
          </div>
        </Panel>
      ))}
    </div>
  )
}
