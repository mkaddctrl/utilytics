import type {
  Ability,
  AbilityCategory,
  Dataset,
  EconomyType,
  EventPosition,
  GameMap,
  MapId,
  MapPoint,
  Match,
  Round,
  Side,
  UtilityEvent,
} from '@/types'
import { createRng, hashString } from '@/utils/random'
import { agents } from './agents'
import { maps } from './maps'
import { players, teams } from './teams'

/*
 * FICTIONAL DEMONSTRATION DATA.
 * Matches, scores and utility events are procedurally generated from a fixed seed.
 * They are not real professional match statistics.
 */

type MatchSpec = [id: string, mapId: MapId, teamA: string, teamB: string, scoreA: number, scoreB: number, date: string, event: string]

const EVENT_A = 'Demo Circuit — Stage 2'
const EVENT_B = 'Fictional Invitational'

const MATCH_SPECS: MatchSpec[] = [
  ['m-1201', 'ascent', 'nwd', 'kst', 13, 9, '2026-12-12', EVENT_A],
  ['m-1202', 'bind', 'vnt', 'obs', 11, 13, '2026-12-12', EVENT_A],
  ['m-1203', 'haven', 'nwd', 'vnt', 13, 7, '2026-12-10', EVENT_A],
  ['m-1204', 'split', 'kst', 'obs', 13, 11, '2026-12-10', EVENT_A],
  ['m-1205', 'lotus', 'nwd', 'obs', 10, 13, '2026-12-08', EVENT_A],
  ['m-1206', 'ascent', 'vnt', 'kst', 13, 5, '2026-12-08', EVENT_A],
  ['m-1207', 'bind', 'nwd', 'kst', 13, 10, '2026-12-05', EVENT_B],
  ['m-1208', 'haven', 'obs', 'kst', 8, 13, '2026-12-05', EVENT_B],
  ['m-1209', 'split', 'nwd', 'vnt', 13, 11, '2026-12-03', EVENT_B],
  ['m-1210', 'lotus', 'kst', 'vnt', 13, 8, '2026-12-03', EVENT_B],
  ['m-1211', 'ascent', 'obs', 'nwd', 9, 13, '2026-12-01', EVENT_B],
  ['m-1212', 'haven', 'vnt', 'obs', 13, 12, '2026-12-01', EVENT_B],
]

const PAIRED: AbilityCategory[] = ['smoke', 'flash', 'recon', 'molly', 'wall']
const PLACED: AbilityCategory[] = ['trap']

const clamp = (v: number) => Math.min(0.98, Math.max(0.02, v))
const round3 = (v: number) => Math.round(v * 1000) / 1000

function buildRounds(spec: MatchSpec, rng: ReturnType<typeof createRng>, map: GameMap): Round[] {
  const [, , teamA, teamB, scoreA, scoreB] = spec
  const winner = scoreA > scoreB ? teamA : teamB
  const loser = winner === teamA ? teamB : teamA
  const winnerScore = Math.max(scoreA, scoreB)
  const loserScore = Math.min(scoreA, scoreB)
  const sequence = [...Array(winnerScore - 1).fill(winner), ...Array(loserScore).fill(loser)] as string[]
  for (let i = sequence.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1))
    ;[sequence[i], sequence[j]] = [sequence[j], sequence[i]]
  }
  sequence.push(winner)

  return sequence.map((winnerTeamId, index) => {
    const number = index + 1
    const attackingTeamId = number <= 12 ? teamA : teamB
    let economy: EconomyType = 'full'
    if (number === 1 || number === 13) economy = 'pistol'
    else if (number === 2 || number === 14) economy = rng.next() < 0.6 ? 'eco' : 'force'
    else if (rng.next() < 0.12) economy = rng.next() < 0.5 ? 'eco' : 'force'
    const attackersWon = winnerTeamId === attackingTeamId
    const planted = rng.next() < (attackersWon ? 0.85 : 0.35)
    return {
      number,
      winnerTeamId,
      attackingTeamId,
      economy,
      plantSite: planted ? rng.pick(map.sites) : null,
    }
  })
}

function jitter(rng: ReturnType<typeof createRng>, p: MapPoint, spread: number): MapPoint {
  return { x: round3(clamp(p.x + rng.gaussian(spread))), y: round3(clamp(p.y + rng.gaussian(spread))) }
}

function positionsFor(
  rng: ReturnType<typeof createRng>,
  category: AbilityCategory,
  origin: MapPoint,
  target: MapPoint,
): EventPosition[] {
  if (rng.next() < 0.07) {
    const mid = { x: (origin.x + target.x) / 2, y: (origin.y + target.y) / 2 }
    return [{ kind: 'unknown', point: jitter(rng, mid, 0.08) }]
  }
  if (PAIRED.includes(category)) {
    const cast: EventPosition = { kind: 'cast', point: jitter(rng, origin, 0.05) }
    if (rng.next() < 0.09) return [cast]
    return [cast, { kind: 'landing', point: jitter(rng, target, 0.035) }]
  }
  if (PLACED.includes(category)) {
    return [{ kind: 'landing', point: jitter(rng, target, 0.03) }]
  }
  const t = 0.3 + rng.next() * 0.4
  const along = { x: origin.x + (target.x - origin.x) * t, y: origin.y + (target.y - origin.y) * t }
  return [{ kind: 'cast', point: jitter(rng, along, 0.04) }]
}

function eventTime(rng: ReturnType<typeof createRng>, side: Side, category: AbilityCategory): number {
  if (category === 'trap') return rng.int(1, 12)
  if (category === 'ultimate') return rng.int(35, 95)
  return side === 'attack' ? rng.int(14, 80) : rng.int(3, 55)
}

function generateEvents(match: Match, map: GameMap, rng: ReturnType<typeof createRng>): UtilityEvent[] {
  const events: UtilityEvent[] = []
  let counter = 0
  for (const round of match.rounds) {
    for (const teamId of [match.teamAId, match.teamBId]) {
      const team = teams.find((t) => t.id === teamId)!
      const side: Side = round.attackingTeamId === teamId ? 'attack' : 'defense'
      const sideZones = map.zones.filter((z) => z.side === side)
      const roster = players.filter((p) => p.teamId === teamId)
      roster.forEach((player, index) => {
        const agent = agents.find((a) => a.id === team.compositions[match.mapId][index])!
        const count = round.economy === 'pistol' ? rng.int(0, 1) : round.economy === 'eco' ? rng.int(0, 2) : rng.int(1, 3)
        for (let n = 0; n < count; n++) {
          const ability: Ability = rng.weighted(
            agent.abilities,
            agent.abilities.map((a) => (a.category === 'ultimate' ? 0.3 : 3)),
          )
          const candidates = sideZones.filter((z) => z.kinds.includes(ability.category))
          const pool = candidates.length > 0 ? candidates : sideZones
          const zone = rng.weighted(
            pool,
            pool.map((z) => {
              const teamBias = (hashString(teamId + z.id) % 7) ** 1.6
              const playerBias = 1 + (hashString(player.id + z.id) % 3) * 0.6
              return (1 + teamBias) * playerBias
            }),
          )
          events.push({
            id: `${match.id}-e${counter++}`,
            matchId: match.id,
            mapId: match.mapId,
            round: round.number,
            teamId,
            playerId: player.id,
            agentId: agent.id,
            abilityId: ability.id,
            side,
            time: eventTime(rng, side, ability.category),
            zoneId: zone.id,
            positions: positionsFor(rng, ability.category, zone.origin, zone.target),
          })
        }
      })
    }
  }
  return events.sort((a, b) => a.round - b.round || a.time - b.time)
}

export function generateDataset(): Dataset {
  const matches: Match[] = []
  const events: UtilityEvent[] = []

  for (const spec of MATCH_SPECS) {
    const [id, mapId, teamAId, teamBId, scoreA, scoreB, date, event] = spec
    const rng = createRng(hashString(id))
    const map = maps.find((m) => m.id === mapId)!
    const match: Match = { id, mapId, date, event, teamAId, teamBId, scoreA, scoreB, rounds: buildRounds(spec, rng, map) }
    matches.push(match)
    events.push(...generateEvents(match, map, rng))
  }

  return {
    generatedAt: '2026-12-15T09:00:00Z',
    isDemo: true,
    maps,
    agents,
    teams,
    players,
    matches,
    events,
    activity: [
      { id: 'a1', time: '12 min ago', kind: 'pattern', message: 'Pattern flagged: OB6 defensive A Main stall on Lotus (demo)' },
      { id: 'a2', time: '38 min ago', kind: 'ingest', message: 'Ingested m-1201 · NWD vs KST · Ascent · 22 rounds' },
      { id: 'a3', time: '1 h ago', kind: 'report', message: 'Scouting brief exported for Kestrel Gaming (demo)' },
      { id: 'a4', time: '2 h ago', kind: 'ingest', message: 'Ingested m-1202 · VNT vs OB6 · Bind · 24 rounds' },
      { id: 'a5', time: '3 h ago', kind: 'pattern', message: 'Pattern flagged: NWD B Main entry utility on Ascent (demo)' },
      { id: 'a6', time: 'Yesterday', kind: 'ingest', message: 'Coordinate calibration updated for Haven schematic' },
    ],
  }
}
