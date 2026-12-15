import type { AbilityCategory, GameMap, MapArea, MapId, MapZone, Side } from '@/types'

/*
 * Schematic placeholder layouts. They approximate the broad structure of each map
 * (sites, lanes, spawns) so the SVG overlay can be developed against normalized
 * coordinates. Replace `areas` with an official minimap image once licensed assets
 * and calibrated coordinate transforms are available.
 */

type AreaSpec = [id: string, label: string, kind: MapArea['kind'], x: number, y: number, w: number, h: number]
type ZoneSpec = [label: string, side: Side, kinds: AbilityCategory[], tx: number, ty: number, ox: number, oy: number]

const ATK_SPAWN: AreaSpec = ['atk-spawn', 'Attacker Spawn', 'spawn', 0.32, 0.86, 0.36, 0.1]
const DEF_SPAWN: AreaSpec = ['def-spawn', 'Defender Spawn', 'spawn', 0.38, 0.03, 0.24, 0.09]

function build(id: MapId, name: string, sites: string[], areas: AreaSpec[], zones: ZoneSpec[]): GameMap {
  return {
    id,
    name,
    sites,
    areas: [ATK_SPAWN, DEF_SPAWN, ...areas].map(([areaId, label, kind, x, y, w, h]) => ({
      id: areaId,
      label,
      kind,
      rect: [x, y, w, h],
    })),
    zones: zones.map(([label, side, kinds, tx, ty, ox, oy], index): MapZone => ({
      id: `${id}-z${index}`,
      label,
      side,
      kinds,
      target: { x: tx, y: ty },
      origin: { x: ox, y: oy },
    })),
  }
}

const SMOKE: AbilityCategory[] = ['smoke', 'wall']
const ENTRY: AbilityCategory[] = ['flash', 'recon', 'molly']
const HOLD: AbilityCategory[] = ['trap', 'molly', 'recon']
const STALL: AbilityCategory[] = ['molly', 'smoke', 'wall', 'flash']
const ANY: AbilityCategory[] = ['movement', 'heal', 'ultimate', 'smoke', 'flash', 'recon', 'molly', 'wall', 'trap']

export const maps: GameMap[] = [
  build(
    'ascent',
    'Ascent',
    ['A', 'B'],
    [
      ['a-site', 'A Site', 'site', 0.07, 0.16, 0.25, 0.22],
      ['b-site', 'B Site', 'site', 0.68, 0.16, 0.25, 0.22],
      ['a-main', 'A Main', 'lane', 0.07, 0.44, 0.13, 0.3],
      ['a-link', 'A Link', 'link', 0.32, 0.26, 0.08, 0.12],
      ['mid', 'Mid Courtyard', 'mid', 0.4, 0.3, 0.2, 0.26],
      ['mid-bottom', 'Mid Bottom', 'lane', 0.45, 0.56, 0.1, 0.22],
      ['market', 'Market', 'link', 0.6, 0.3, 0.08, 0.12],
      ['b-main', 'B Main', 'lane', 0.8, 0.44, 0.13, 0.3],
      ['lobby', 'Lobby', 'lane', 0.07, 0.76, 0.86, 0.08],
      ['def-link', 'Defender Link', 'link', 0.07, 0.11, 0.86, 0.05],
    ],
    [
      ['A Heaven smoke', 'attack', SMOKE, 0.12, 0.2, 0.13, 0.66],
      ['A Tree smoke', 'attack', SMOKE, 0.3, 0.3, 0.13, 0.62],
      ['A Main entry', 'attack', ENTRY, 0.15, 0.36, 0.13, 0.7],
      ['Market smoke', 'attack', SMOKE, 0.64, 0.36, 0.5, 0.7],
      ['Courtyard clear', 'attack', ENTRY, 0.5, 0.4, 0.5, 0.74],
      ['B Main entry', 'attack', ENTRY, 0.84, 0.34, 0.86, 0.7],
      ['B CT smoke', 'attack', SMOKE, 0.78, 0.18, 0.86, 0.66],
      ['Post-plant B', 'attack', ANY, 0.76, 0.26, 0.86, 0.48],
      ['A Main stall', 'defense', STALL, 0.13, 0.58, 0.18, 0.24],
      ['A Site anchor', 'defense', HOLD, 0.2, 0.3, 0.2, 0.24],
      ['Mid Bottom deny', 'defense', STALL, 0.5, 0.64, 0.5, 0.36],
      ['Market setup', 'defense', HOLD, 0.64, 0.34, 0.66, 0.24],
      ['B Main stall', 'defense', STALL, 0.86, 0.58, 0.82, 0.24],
      ['B Site anchor', 'defense', HOLD, 0.8, 0.28, 0.82, 0.22],
    ],
  ),
  build(
    'bind',
    'Bind',
    ['A', 'B'],
    [
      ['a-site', 'A Site', 'site', 0.06, 0.18, 0.26, 0.24],
      ['b-site', 'B Site', 'site', 0.68, 0.18, 0.26, 0.24],
      ['a-short', 'A Short', 'lane', 0.32, 0.42, 0.12, 0.16],
      ['a-bath', 'A Bath', 'lane', 0.06, 0.46, 0.16, 0.28],
      ['b-hookah', 'Hookah', 'lane', 0.56, 0.42, 0.14, 0.16],
      ['b-long', 'B Long', 'lane', 0.82, 0.46, 0.12, 0.28],
      ['tele-a', 'Teleporter', 'link', 0.45, 0.6, 0.1, 0.08],
      ['lobby', 'Lobby', 'lane', 0.06, 0.76, 0.88, 0.08],
      ['def-link', 'Defender Link', 'link', 0.3, 0.12, 0.4, 0.06],
    ],
    [
      ['A Heaven smoke', 'attack', SMOKE, 0.14, 0.2, 0.14, 0.7],
      ['A Short smoke', 'attack', SMOKE, 0.3, 0.36, 0.38, 0.66],
      ['A Bath entry', 'attack', ENTRY, 0.14, 0.42, 0.14, 0.72],
      ['Hookah entry', 'attack', ENTRY, 0.66, 0.4, 0.62, 0.7],
      ['B Long smoke', 'attack', SMOKE, 0.86, 0.24, 0.88, 0.72],
      ['B Elbow clear', 'attack', ENTRY, 0.8, 0.38, 0.88, 0.7],
      ['Post-plant A', 'attack', ANY, 0.2, 0.28, 0.14, 0.5],
      ['A Bath stall', 'defense', STALL, 0.14, 0.6, 0.2, 0.26],
      ['A Short hold', 'defense', HOLD, 0.36, 0.5, 0.3, 0.3],
      ['Hookah deny', 'defense', STALL, 0.62, 0.5, 0.7, 0.3],
      ['B Long stall', 'defense', STALL, 0.88, 0.62, 0.86, 0.28],
      ['B Site anchor', 'defense', HOLD, 0.78, 0.3, 0.8, 0.22],
      ['Teleporter alarm', 'defense', HOLD, 0.5, 0.64, 0.4, 0.4],
    ],
  ),
  build(
    'haven',
    'Haven',
    ['A', 'B', 'C'],
    [
      ['a-site', 'A Site', 'site', 0.04, 0.16, 0.22, 0.22],
      ['b-site', 'B Site', 'site', 0.4, 0.2, 0.2, 0.16],
      ['c-site', 'C Site', 'site', 0.74, 0.16, 0.22, 0.22],
      ['a-long', 'A Long', 'lane', 0.04, 0.42, 0.1, 0.32],
      ['a-short', 'A Sewer', 'lane', 0.16, 0.44, 0.12, 0.16],
      ['mid', 'Mid Courtyard', 'mid', 0.38, 0.42, 0.24, 0.2],
      ['garage', 'Garage', 'lane', 0.64, 0.44, 0.12, 0.16],
      ['c-long', 'C Long', 'lane', 0.86, 0.42, 0.1, 0.32],
      ['lobby', 'Lobby', 'lane', 0.04, 0.76, 0.92, 0.08],
      ['def-link', 'Defender Link', 'link', 0.26, 0.12, 0.48, 0.05],
    ],
    [
      ['A Long smoke', 'attack', SMOKE, 0.09, 0.22, 0.09, 0.72],
      ['A Sewer entry', 'attack', ENTRY, 0.2, 0.38, 0.22, 0.7],
      ['B Mid smoke', 'attack', SMOKE, 0.5, 0.3, 0.5, 0.7],
      ['Garage entry', 'attack', ENTRY, 0.7, 0.4, 0.7, 0.7],
      ['C Long smoke', 'attack', SMOKE, 0.9, 0.22, 0.9, 0.72],
      ['C Site clear', 'attack', ENTRY, 0.82, 0.32, 0.9, 0.66],
      ['Post-plant C', 'attack', ANY, 0.84, 0.26, 0.9, 0.5],
      ['A Long stall', 'defense', STALL, 0.09, 0.6, 0.1, 0.24],
      ['A Sewer hold', 'defense', HOLD, 0.22, 0.5, 0.18, 0.26],
      ['Mid Window deny', 'defense', STALL, 0.5, 0.52, 0.5, 0.3],
      ['Garage hold', 'defense', HOLD, 0.7, 0.5, 0.74, 0.28],
      ['C Long stall', 'defense', STALL, 0.91, 0.6, 0.88, 0.24],
      ['C Site anchor', 'defense', HOLD, 0.82, 0.28, 0.84, 0.22],
    ],
  ),
  build(
    'split',
    'Split',
    ['A', 'B'],
    [
      ['a-site', 'A Site', 'site', 0.06, 0.14, 0.24, 0.22],
      ['b-site', 'B Site', 'site', 0.7, 0.14, 0.24, 0.22],
      ['a-ramps', 'A Ramps', 'lane', 0.08, 0.38, 0.18, 0.14],
      ['a-main', 'A Main', 'lane', 0.06, 0.54, 0.14, 0.2],
      ['vents', 'Vents', 'link', 0.28, 0.3, 0.1, 0.1],
      ['mid', 'Mid', 'mid', 0.38, 0.36, 0.24, 0.26],
      ['b-link', 'B Link', 'link', 0.62, 0.3, 0.1, 0.1],
      ['b-main', 'B Main', 'lane', 0.78, 0.4, 0.14, 0.34],
      ['lobby', 'Lobby', 'lane', 0.06, 0.76, 0.88, 0.08],
      ['def-link', 'Defender Link', 'link', 0.3, 0.1, 0.4, 0.05],
    ],
    [
      ['A Heaven smoke', 'attack', SMOKE, 0.2, 0.18, 0.12, 0.66],
      ['A Ramps entry', 'attack', ENTRY, 0.16, 0.42, 0.12, 0.68],
      ['Mid Mail smoke', 'attack', SMOKE, 0.34, 0.36, 0.5, 0.7],
      ['Mid control', 'attack', ENTRY, 0.5, 0.46, 0.5, 0.72],
      ['B Heaven smoke', 'attack', SMOKE, 0.82, 0.18, 0.85, 0.7],
      ['B Main entry', 'attack', ENTRY, 0.84, 0.38, 0.85, 0.7],
      ['Post-plant B', 'attack', ANY, 0.78, 0.26, 0.85, 0.46],
      ['A Main stall', 'defense', STALL, 0.13, 0.62, 0.16, 0.26],
      ['A Ramps hold', 'defense', HOLD, 0.18, 0.44, 0.18, 0.26],
      ['Mid Vents deny', 'defense', STALL, 0.34, 0.36, 0.4, 0.22],
      ['Mid Bottom deny', 'defense', STALL, 0.5, 0.56, 0.5, 0.3],
      ['B Main stall', 'defense', STALL, 0.85, 0.6, 0.82, 0.24],
      ['B Site anchor', 'defense', HOLD, 0.8, 0.26, 0.82, 0.2],
    ],
  ),
  build(
    'lotus',
    'Lotus',
    ['A', 'B', 'C'],
    [
      ['a-site', 'A Site', 'site', 0.04, 0.18, 0.24, 0.2],
      ['b-site', 'B Site', 'site', 0.4, 0.22, 0.2, 0.16],
      ['c-site', 'C Site', 'site', 0.72, 0.18, 0.24, 0.2],
      ['a-main', 'A Main', 'lane', 0.06, 0.42, 0.14, 0.32],
      ['a-tree', 'A Tree', 'link', 0.22, 0.4, 0.14, 0.1],
      ['b-main', 'B Main', 'lane', 0.44, 0.42, 0.12, 0.32],
      ['c-mound', 'C Mound', 'link', 0.62, 0.42, 0.14, 0.12],
      ['c-main', 'C Main', 'lane', 0.82, 0.42, 0.12, 0.32],
      ['lobby', 'Lobby', 'lane', 0.04, 0.76, 0.92, 0.08],
      ['def-link', 'Defender Link', 'link', 0.28, 0.13, 0.44, 0.05],
    ],
    [
      ['A Main smoke', 'attack', SMOKE, 0.14, 0.22, 0.13, 0.7],
      ['A Tree clear', 'attack', ENTRY, 0.28, 0.42, 0.13, 0.68],
      ['B Upper smoke', 'attack', SMOKE, 0.5, 0.26, 0.5, 0.72],
      ['B Main entry', 'attack', ENTRY, 0.5, 0.4, 0.5, 0.72],
      ['C Mound smoke', 'attack', SMOKE, 0.7, 0.36, 0.88, 0.7],
      ['C Main entry', 'attack', ENTRY, 0.86, 0.36, 0.88, 0.72],
      ['Post-plant C', 'attack', ANY, 0.82, 0.28, 0.88, 0.5],
      ['A Main stall', 'defense', STALL, 0.13, 0.6, 0.12, 0.26],
      ['A Tree hold', 'defense', HOLD, 0.28, 0.45, 0.2, 0.3],
      ['B Main deny', 'defense', STALL, 0.5, 0.58, 0.5, 0.3],
      ['C Mound hold', 'defense', HOLD, 0.68, 0.48, 0.8, 0.3],
      ['C Main stall', 'defense', STALL, 0.88, 0.6, 0.86, 0.26],
      ['A Site anchor', 'defense', HOLD, 0.16, 0.3, 0.14, 0.22],
    ],
  ),
]

export const MAP_IDS: MapId[] = maps.map((m) => m.id)
