import { useMemo } from 'react'
import { SideAreaChart, SideBarChart } from '@/components/charts/Charts'
import { Panel } from '@/components/ui/Panel'
import { EmptyState } from '@/components/ui/States'
import { useData } from '@/context/DataContext'
import type { AbilityCategory, Match, UtilityEvent } from '@/types'
import { usageByRound } from '@/utils/analytics'

const CATEGORY_ORDER: AbilityCategory[] = ['smoke', 'flash', 'recon', 'molly', 'wall', 'trap', 'movement', 'heal', 'ultimate']

export function UsageCharts({ events, matches }: { events: UtilityEvent[]; matches: Match[] }) {
  const { abilityById } = useData()

  const { byRound, byCategory, byTime } = useMemo(() => {
    const maxRound = Math.max(13, ...matches.map((m) => m.rounds.length))
    // Each match contributes one team per side per round, so per-match averages are per-team-per-round.
    const byRound = usageByRound(events, maxRound, matches.length).map((r) => ({ label: `${r.round}`, attack: r.attack, defense: r.defense }))

    const cats = new Map(CATEGORY_ORDER.map((c) => [c, { attack: 0, defense: 0 }]))
    for (const e of events) {
      const cat = abilityById.get(e.abilityId)?.category
      if (cat) cats.get(cat)![e.side]++
    }
    const byCategory = CATEGORY_ORDER.map((c) => ({ label: c, ...cats.get(c)! })).filter((r) => r.attack + r.defense > 0)

    const buckets = Array.from({ length: 10 }, (_, i) => ({ label: `${i * 10}s`, attack: 0, defense: 0 }))
    for (const e of events) buckets[Math.min(9, Math.floor(e.time / 10))][e.side]++
    return { byRound, byCategory, byTime: buckets }
  }, [events, matches, abilityById])

  if (events.length === 0) {
    return (
      <Panel title="Utility usage">
        <EmptyState title="No utility events for this scope" />
      </Panel>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
      <Panel title="Utility per round" subtitle="Avg events per match" className="xl:col-span-3">
        <SideAreaChart data={byRound} height={230} />
      </Panel>
      <Panel title="Round timing" subtitle="Events by seconds elapsed" className="xl:col-span-2">
        <SideBarChart data={byTime} height={230} stacked />
      </Panel>
      <Panel title="Category mix" subtitle="Total events by ability type" className="xl:col-span-5">
        <SideBarChart data={byCategory} height={200} />
      </Panel>
    </div>
  )
}
