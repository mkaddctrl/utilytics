export type MapId = 'ascent' | 'bind' | 'haven' | 'split' | 'lotus'
export type Side = 'attack' | 'defense'
export type AbilitySlot = 'C' | 'Q' | 'E' | 'X'

export type AbilityCategory =
  | 'smoke'
  | 'flash'
  | 'recon'
  | 'molly'
  | 'wall'
  | 'trap'
  | 'movement'
  | 'heal'
  | 'ultimate'

export type AgentRole = 'Controller' | 'Initiator' | 'Sentinel' | 'Duelist'

/** Normalized map coordinate: 0..1 on both axes, origin top-left. */
export interface MapPoint {
  x: number
  y: number
}

/**
 * Where a position was recorded relative to the ability's lifecycle.
 * cast    = where the player stood when using the ability
 * landing = where the ability landed or was placed
 * unknown = a position was recorded, but it is unclear which of the two it is
 */
export type PositionKind = 'cast' | 'landing' | 'unknown'

export interface EventPosition {
  kind: PositionKind
  point: MapPoint
}

export interface Ability {
  id: string
  agentId: string
  name: string
  slot: AbilitySlot
  category: AbilityCategory
}

export interface Agent {
  id: string
  name: string
  role: AgentRole
  abilities: Ability[]
}

export interface MapArea {
  id: string
  label: string
  kind: 'site' | 'lane' | 'spawn' | 'mid' | 'link'
  /** x, y, width, height in normalized units */
  rect: [number, number, number, number]
}

export interface MapZone {
  id: string
  label: string
  side: Side
  kinds: AbilityCategory[]
  origin: MapPoint
  target: MapPoint
}

export interface GameMap {
  id: MapId
  name: string
  sites: string[]
  areas: MapArea[]
  zones: MapZone[]
}

export interface Team {
  id: string
  name: string
  tag: string
  region: string
  /** agent composition per map, ordered by player index */
  compositions: Record<MapId, string[]>
}

export interface Player {
  id: string
  teamId: string
  handle: string
  role: AgentRole
}

export type EconomyType = 'pistol' | 'eco' | 'force' | 'full'

export interface Round {
  number: number
  winnerTeamId: string
  attackingTeamId: string
  economy: EconomyType
  plantSite: string | null
}

export interface Match {
  id: string
  mapId: MapId
  date: string
  event: string
  teamAId: string
  teamBId: string
  scoreA: number
  scoreB: number
  rounds: Round[]
}

export interface UtilityEvent {
  id: string
  matchId: string
  mapId: MapId
  round: number
  teamId: string
  playerId: string
  agentId: string
  abilityId: string
  side: Side
  /** seconds since round start */
  time: number
  zoneId: string | null
  positions: EventPosition[]
}

export interface AnalysisActivity {
  id: string
  time: string
  kind: 'ingest' | 'pattern' | 'report'
  message: string
}

export interface Dataset {
  generatedAt: string
  isDemo: boolean
  maps: GameMap[]
  agents: Agent[]
  teams: Team[]
  players: Player[]
  matches: Match[]
  events: UtilityEvent[]
  activity: AnalysisActivity[]
}

export interface UtilityFilters {
  mapId: MapId
  teamId: string | 'all'
  side: Side | 'all'
  agentId: string | 'all'
  abilityId: string | 'all'
  playerId: string | 'all'
  matchId: string | 'all'
  rounds: number[]
}
