import { useMemo } from 'react'
import { Panel } from '@/components/ui/Panel'
import { useData } from '@/context/DataContext'
import type { Match, UtilityEvent } from '@/types'
import { countBy, landingCoverage } from '@/utils/analytics'
import { cn, formatPercent } from '@/utils/format'

export function PlayerTable({ match, events }: { match: Match; events: UtilityEvent[] }) {
  const { playerById, teamById, agentById, abilityById } = useData()

  const rows = useMemo(() => {
    const byPlayer = new Map<string, UtilityEvent[]>()
    for (const e of events) byPlayer.set(e.playerId, [...(byPlayer.get(e.playerId) ?? []), e])
    return [...byPlayer.entries()]
      .map(([playerId, list]) => ({
        player: playerById.get(playerId)!,
        agent: agentById.get(list[0].agentId),
        total: list.length,
        perRound: list.length / match.rounds.length,
        topAbility: abilityById.get(countBy(list, (e) => e.abilityId)[0].key)?.name,
        coverage: landingCoverage(list),
        teamId: list[0].teamId,
      }))
      .sort((a, b) => (a.teamId === b.teamId ? b.total - a.total : a.teamId === match.teamAId ? -1 : 1))
  }, [events, match, playerById, agentById, abilityById])

  const max = Math.max(1, ...rows.map((r) => r.total))

  return (
    <Panel title="Player utility" subtitle="Per-player usage this match" bodyClassName="p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr className="label-caps border-b border-border text-left text-subtle">
              <th scope="col" className="px-4 py-2 font-semibold">Player</th>
              <th scope="col" className="px-4 py-2 font-semibold">Agent</th>
              <th scope="col" className="px-4 py-2 font-semibold">Utility used</th>
              <th scope="col" className="px-4 py-2 text-right font-semibold">Per round</th>
              <th scope="col" className="px-4 py-2 font-semibold">Most used</th>
              <th scope="col" className="px-4 py-2 text-right font-semibold">Landing known</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={r.player.id}
                className={cn('border-b border-border last:border-b-0', i > 0 && rows[i - 1].teamId !== r.teamId && 'border-t-2 border-t-border-strong')}
              >
                <td className="px-4 py-2">
                  <span className="text-foreground">{r.player.handle}</span>{' '}
                  <span className="text-xs text-subtle">{teamById.get(r.teamId)?.tag}</span>
                </td>
                <td className="px-4 py-2 text-muted">{r.agent?.name}</td>
                <td className="px-4 py-2">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-24 bg-border">
                      <div className={cn('h-full', r.teamId === match.teamAId ? 'bg-foreground/70' : 'bg-foreground/35')} style={{ width: `${(r.total / max) * 100}%` }} />
                    </div>
                    <span className="tabular-nums">{r.total}</span>
                  </div>
                </td>
                <td className="px-4 py-2 text-right text-muted tabular-nums">{r.perRound.toFixed(2)}</td>
                <td className="px-4 py-2 text-muted">{r.topAbility}</td>
                <td className="px-4 py-2 text-right text-muted tabular-nums">{formatPercent(r.coverage)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}
