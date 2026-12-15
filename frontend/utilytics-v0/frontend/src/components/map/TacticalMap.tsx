import { memo, useId, useMemo, type KeyboardEvent } from 'react'
import type { GameMap, MapArea, PositionKind, UtilityEvent } from '@/types'
import { heatmapCells } from '@/utils/analytics'
import { cn } from '@/utils/format'

/*
 * SVG overlay system. Everything is drawn in a 1000x1000 viewBox and every event
 * coordinate is normalized (0..1). Swapping the schematic floor for an official
 * minimap image only requires rendering an <image> in <MapFloor> with the same box.
 */

export const VIEWBOX = 1000
const toSvg = (v: number) => v * VIEWBOX

export const SIDE_COLORS = { attack: 'var(--color-accent)', defense: 'var(--color-defense)' } as const
export const UNKNOWN_COLOR = 'var(--color-muted)'

export type MapView = 'markers' | 'heatmap'

interface TacticalMapProps {
  map: GameMap
  events: UtilityEvent[]
  view: MapView
  heatKinds?: PositionKind[]
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  markerScale?: number
  showTrajectories?: boolean
  showLabels?: boolean
  heatIntensity?: number
  compact?: boolean
  describeEvent?: (event: UtilityEvent) => string
}

export function TacticalMap({
  map,
  events,
  view,
  heatKinds = ['landing'],
  selectedId = null,
  onSelect,
  markerScale = 1,
  showTrajectories = true,
  showLabels = true,
  heatIntensity = 1,
  compact = false,
  describeEvent,
}: TacticalMapProps) {
  const rawId = useId()
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '')
  const interactive = Boolean(onSelect)

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
      role="img"
      aria-label={`${map.name} tactical map with ${events.length} utility events`}
      className="block h-full w-full select-none"
      onClick={interactive ? () => onSelect?.(null) : undefined}
    >
      <defs>
        <pattern id={`grid-${uid}`} width="50" height="50" patternUnits="userSpaceOnUse">
          <path d="M50 0H0V50" fill="none" stroke="#ffffff" strokeOpacity="0.035" />
        </pattern>
        <pattern id={`hatch-${uid}`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="10" stroke="#ffffff" strokeOpacity="0.05" strokeWidth="3" />
        </pattern>
        <filter id={`blur-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={compact ? 14 : 18} />
        </filter>
      </defs>

      <MapFloor map={map} uid={uid} showLabels={showLabels && !compact} />

      {view === 'heatmap' ? (
        <HeatLayer events={events} kinds={heatKinds} uid={uid} intensity={heatIntensity} />
      ) : (
        <MarkerLayer
          events={events}
          selectedId={selectedId}
          onSelect={onSelect}
          scale={markerScale * (compact ? 0.8 : 1)}
          showTrajectories={showTrajectories}
          describeEvent={describeEvent}
        />
      )}

      {!compact && (
        <text x="16" y="986" className="font-sans" fontSize="13" fill="#5d636d" letterSpacing="1">
          SCHEMATIC PLACEHOLDER · NOT AN OFFICIAL MINIMAP
        </text>
      )}
    </svg>
  )
}

const AREA_STYLE: Record<MapArea['kind'], { fill: string; stroke: string }> = {
  site: { fill: '#1c2026', stroke: '#3a4049' },
  lane: { fill: '#15181d', stroke: '#2a2f36' },
  mid: { fill: '#171a1f', stroke: '#2e333a' },
  link: { fill: '#14171b', stroke: '#272b31' },
  spawn: { fill: '#101215', stroke: '#23272e' },
}

const MapFloor = memo(function MapFloor({ map, uid, showLabels }: { map: GameMap; uid: string; showLabels: boolean }) {
  return (
    <g>
      <rect width={VIEWBOX} height={VIEWBOX} fill="#0c0e11" />
      <rect width={VIEWBOX} height={VIEWBOX} fill={`url(#grid-${uid})`} />
      {map.areas.map((area) => {
        const [x, y, w, h] = area.rect.map(toSvg)
        const style = AREA_STYLE[area.kind]
        const isSite = area.kind === 'site'
        return (
          <g key={area.id}>
            <rect x={x} y={y} width={w} height={h} fill={style.fill} stroke={style.stroke} strokeWidth={isSite ? 1.5 : 1} />
            {area.kind === 'spawn' && <rect x={x} y={y} width={w} height={h} fill={`url(#hatch-${uid})`} />}
            {isSite && (
              <text
                x={x + w / 2}
                y={y + h / 2 + 22}
                textAnchor="middle"
                fontSize="64"
                fontWeight="700"
                fill="#ffffff"
                fillOpacity="0.07"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {area.label.replace(' Site', '')}
              </text>
            )}
            {showLabels && (
              <text
                x={x + 8}
                y={y + 18}
                fontSize="12"
                fill="#6b717b"
                letterSpacing="1.2"
                style={{ fontFamily: 'var(--font-display)', textTransform: 'uppercase', fontWeight: 600 }}
              >
                {area.label.toUpperCase()}
              </text>
            )}
          </g>
        )
      })}
    </g>
  )
})

function HeatLayer({ events, kinds, uid, intensity }: { events: UtilityEvent[]; kinds: PositionKind[]; uid: string; intensity: number }) {
  const cells = useMemo(() => heatmapCells(events, kinds, 36), [events, kinds])
  const max = Math.max(1, ...cells.map((c) => c.value))
  return (
    <g filter={`url(#blur-${uid})`} style={{ mixBlendMode: 'screen' }} aria-hidden>
      {cells.map((cell) => {
        const t = Math.min(1, (cell.value / max) * intensity)
        return (
          <circle
            key={`${cell.x}-${cell.y}`}
            cx={toSvg(cell.x)}
            cy={toSvg(cell.y)}
            r={18 + t * 26}
            fill={t > 0.66 ? '#ff9a9d' : '#e5484d'}
            fillOpacity={0.15 + t * 0.75}
          />
        )
      })}
    </g>
  )
}

interface MarkerLayerProps {
  events: UtilityEvent[]
  selectedId: string | null
  onSelect?: (id: string | null) => void
  scale: number
  showTrajectories: boolean
  describeEvent?: (event: UtilityEvent) => string
}

function MarkerLayer({ events, selectedId, onSelect, scale, showTrajectories, describeEvent }: MarkerLayerProps) {
  const hasSelection = selectedId !== null
  const ordered = useMemo(() => {
    if (!selectedId) return events
    const selected = events.find((e) => e.id === selectedId)
    return selected ? [...events.filter((e) => e.id !== selectedId), selected] : events
  }, [events, selectedId])

  return (
    <g>
      {ordered.map((event) => {
        const isSelected = event.id === selectedId
        const cast = event.positions.find((p) => p.kind === 'cast')
        const landing = event.positions.find((p) => p.kind === 'landing')
        const color = SIDE_COLORS[event.side]
        const onKeyDown = (e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelect?.(isSelected ? null : event.id)
          }
        }
        return (
          <g
            key={event.id}
            role={onSelect ? 'button' : undefined}
            tabIndex={onSelect ? 0 : undefined}
            aria-label={describeEvent?.(event)}
            aria-pressed={onSelect ? isSelected : undefined}
            onKeyDown={onSelect ? onKeyDown : undefined}
            onClick={
              onSelect
                ? (e) => {
                    e.stopPropagation()
                    onSelect(isSelected ? null : event.id)
                  }
                : undefined
            }
            className={cn('outline-none transition-opacity duration-200', onSelect && 'cursor-pointer [&:focus-visible_.focus-ring]:opacity-100')}
            opacity={hasSelection && !isSelected ? 0.22 : 1}
          >
            {describeEvent && <title>{describeEvent(event)}</title>}
            {showTrajectories && cast && landing && (
              <line
                x1={toSvg(cast.point.x)}
                y1={toSvg(cast.point.y)}
                x2={toSvg(landing.point.x)}
                y2={toSvg(landing.point.y)}
                stroke={color}
                strokeOpacity={isSelected ? 0.9 : 0.28}
                strokeWidth={isSelected ? 2 : 1}
                strokeDasharray="4 5"
              />
            )}
            {event.positions.map((p) => (
              <PositionMarker
                key={p.kind}
                kind={p.kind}
                x={toSvg(p.point.x)}
                y={toSvg(p.point.y)}
                color={color}
                scale={scale * (isSelected ? 1.6 : 1)}
              />
            ))}
            {isSelected &&
              event.positions.map((p) => (
                <circle
                  key={`sel-${p.kind}`}
                  cx={toSvg(p.point.x)}
                  cy={toSvg(p.point.y)}
                  r={18 * scale}
                  fill="none"
                  stroke="var(--color-foreground)"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              ))}
            {event.positions[0] && (
              <circle
                className="focus-ring opacity-0"
                cx={toSvg(event.positions[0].point.x)}
                cy={toSvg(event.positions[0].point.y)}
                r={16 * scale}
                fill="none"
                stroke="var(--color-foreground)"
                strokeWidth="2"
              />
            )}
          </g>
        )
      })}
    </g>
  )
}

interface PositionMarkerProps {
  kind: PositionKind
  x: number
  y: number
  color: string
  scale: number
}

/**
 * Three deliberately distinct encodings:
 *  cast    → hollow ring in side colour          (where the player stood)
 *  landing → solid diamond in side colour        (where the ability landed / was placed)
 *  unknown → dashed grey square, no side colour  (position recorded, meaning unclear)
 */
export function PositionMarker({ kind, x, y, color, scale }: PositionMarkerProps) {
  if (kind === 'cast') {
    const r = 6.5 * scale
    return <circle cx={x} cy={y} r={r} fill="#0c0e11" stroke={color} strokeWidth={2.25 * Math.min(scale, 1.3)} />
  }
  if (kind === 'landing') {
    const s = 7.5 * scale
    return (
      <path
        d={`M${x} ${y - s}L${x + s} ${y}L${x} ${y + s}L${x - s} ${y}Z`}
        fill={color}
        stroke="#0c0e11"
        strokeWidth="1.5"
      />
    )
  }
  const s = 6 * scale
  return (
    <rect
      x={x - s}
      y={y - s}
      width={s * 2}
      height={s * 2}
      fill="none"
      stroke={UNKNOWN_COLOR}
      strokeWidth="1.75"
      strokeDasharray="3 2.5"
    />
  )
}
