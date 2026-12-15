import type { DataIndex } from '@/context/DataContext'
import type { AbilityCategory, MapId, PositionKind, Side, UtilityEvent, UtilityFilters } from '@/types'

export function filterEvents(events: UtilityEvent[], f: UtilityFilters): UtilityEvent[] {
  const rounds = f.rounds.length > 0 ? new Set(f.rounds) : null
  return events.filter(
    (e) =>
      e.mapId === f.mapId &&
      (f.teamId === 'all' || e.teamId === f.teamId) &&
      (f.side === 'all' || e.side === f.side) &&
      (f.agentId === 'all' || e.agentId === f.agentId) &&
      (f.abilityId === 'all' || e.abilityId === f.abilityId) &&
      (f.playerId === 'all' || e.playerId === f.playerId) &&
      (f.matchId === 'all' || e.matchId === f.matchId) &&
      (!rounds || rounds.has(e.round)),
  )
}

export interface Count {
  key: string
  count: number
}

export function countBy<T>(items: T[], key: (item: T) => string): Count[] {
  const counts = new Map<string, number>()
  for (const item of items) {
    const k = key(item)
    counts.set(k, (counts.get(k) ?? 0) + 1)
  }
  return [...counts.entries()].map(([k, count]) => ({ key: k, count })).sort((a, b) => b.count - a.count)
}

export function positionKindCounts(events: UtilityEvent[]): Record<PositionKind, number> {
  const result: Record<PositionKind, number> = { cast: 0, landing: 0, unknown: 0 }
  for (const e of events) for (const p of e.positions) result[p.kind]++
  return result
}

/** Share of events with a known landing/placement position. */
export function landingCoverage(events: UtilityEvent[]): number {
  if (events.length === 0) return 0
  return events.filter((e) => e.positions.some((p) => p.kind === 'landing')).length / events.length
}

export function categoryOf(index: DataIndex, e: UtilityEvent): AbilityCategory {
  return index.abilityById.get(e.abilityId)?.category ?? 'recon'
}

export function usageByRound(events: UtilityEvent[], maxRound: number, matchCount: number) {
  const rows = Array.from({ length: maxRound }, (_, i) => ({ round: i + 1, attack: 0, defense: 0 }))
  for (const e of events) {
    const row = rows[e.round - 1]
    if (row) row[e.side]++
  }
  const divisor = Math.max(1, matchCount)
  return rows.map((r) => ({
    round: r.round,
    attack: Math.round((r.attack / divisor) * 10) / 10,
    defense: Math.round((r.defense / divisor) * 10) / 10,
  }))
}

export interface HeatCell {
  x: number
  y: number
  value: number
}

export function heatmapCells(events: UtilityEvent[], kinds: PositionKind[], size = 40): HeatCell[] {
  const grid = new Map<string, HeatCell>()
  for (const e of events) {
    for (const p of e.positions) {
      if (!kinds.includes(p.kind)) continue
      const gx = Math.floor(p.point.x * size)
      const gy = Math.floor(p.point.y * size)
      const key = `${gx}:${gy}`
      const cell = grid.get(key) ?? { x: (gx + 0.5) / size, y: (gy + 0.5) / size, value: 0 }
      cell.value++
      grid.set(key, cell)
    }
  }
  return [...grid.values()]
}

/** Number of rounds a team played on a given side, optionally restricted to a map. */
export function roundsPlayed(index: DataIndex, teamId: string, side: Side, mapId: MapId | 'all'): number {
  let total = 0
  for (const match of index.dataset.matches) {
    if (mapId !== 'all' && match.mapId !== mapId) continue
    if (match.teamAId !== teamId && match.teamBId !== teamId) continue
    total += match.rounds.filter((r) => (r.attackingTeamId === teamId) === (side === 'attack')).length
  }
  return total
}

export interface RoundRef {
  matchId: string
  round: number
}

export interface Pattern {
  id: string
  zoneId: string
  zoneLabel: string
  mapId: MapId
  side: Side
  evidence: number
  roundsWithPattern: number
  sampleRounds: number
  rate: number
  topAbility: string
  topPlayer: string
  avgTime: number
  roundRefs: RoundRef[]
}

export function detectPatterns(index: DataIndex, teamId: string, mapId: MapId | 'all'): Pattern[] {
  const events = index.dataset.events.filter(
    (e) => e.teamId === teamId && e.zoneId && (mapId === 'all' || e.mapId === mapId),
  )
  const groups = new Map<string, UtilityEvent[]>()
  for (const e of events) {
    const list = groups.get(e.zoneId!) ?? []
    list.push(e)
    groups.set(e.zoneId!, list)
  }

  const patterns: Pattern[] = []
  for (const [zoneId, list] of groups) {
    const first = list[0]
    const map = index.mapById.get(first.mapId)!
    const zone = map.zones.find((z) => z.id === zoneId)!
    const refMap = new Map<string, RoundRef>()
    for (const e of list) refMap.set(`${e.matchId}:${e.round}`, { matchId: e.matchId, round: e.round })
    const sampleRounds = roundsPlayed(index, teamId, zone.side, first.mapId)
    const topAbilityId = countBy(list, (e) => e.abilityId)[0].key
    const topPlayerId = countBy(list, (e) => e.playerId)[0].key
    patterns.push({
      id: `${teamId}-${zoneId}`,
      zoneId,
      zoneLabel: zone.label,
      mapId: first.mapId,
      side: zone.side,
      evidence: list.length,
      roundsWithPattern: refMap.size,
      sampleRounds,
      rate: sampleRounds ? refMap.size / sampleRounds : 0,
      topAbility: index.abilityById.get(topAbilityId)?.name ?? topAbilityId,
      topPlayer: index.playerById.get(topPlayerId)?.handle ?? topPlayerId,
      avgTime: Math.round(list.reduce((s, e) => s + e.time, 0) / list.length),
      roundRefs: [...refMap.values()].sort((a, b) => a.matchId.localeCompare(b.matchId) || a.round - b.round),
    })
  }
  return patterns.sort((a, b) => b.rate - a.rate || b.evidence - a.evidence)
}

export function confidenceLabel(sampleRounds: number, rate: number): 'High' | 'Medium' | 'Low' {
  if (sampleRounds >= 20 && rate >= 0.5) return 'High'
  if (sampleRounds >= 10 && rate >= 0.3) return 'Medium'
  return 'Low'
}
