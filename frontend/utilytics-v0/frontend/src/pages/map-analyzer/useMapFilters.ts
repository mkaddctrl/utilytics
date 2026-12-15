import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { useSettings } from '@/context/SettingsContext'
import { MAP_IDS } from '@/data/maps'
import type { MapId, PositionKind, Side, UtilityFilters } from '@/types'
import type { MapView } from '@/components/map/TacticalMap'

export interface MapAnalyzerState extends UtilityFilters {
  view: MapView
  heatKind: PositionKind
  selectedId: string | null
}

/** Filter state lives in the URL so views are shareable and search results can deep-link. */
export function useMapFilters() {
  const [params, setParams] = useSearchParams()
  const { settings } = useSettings()

  const state = useMemo<MapAnalyzerState>(() => {
    const map = params.get('map') as MapId | null
    const side = params.get('side')
    const view = params.get('view')
    const heat = params.get('heat')
    return {
      mapId: map && MAP_IDS.includes(map) ? map : settings.defaultMapId,
      teamId: params.get('team') ?? 'all',
      side: side === 'attack' || side === 'defense' ? (side as Side) : 'all',
      agentId: params.get('agent') ?? 'all',
      abilityId: params.get('ability') ?? 'all',
      playerId: params.get('player') ?? 'all',
      matchId: params.get('match') ?? 'all',
      rounds: (params.get('rounds') ?? '')
        .split(',')
        .map(Number)
        .filter((n) => Number.isInteger(n) && n > 0),
      view: view === 'heatmap' || view === 'markers' ? view : settings.defaultView,
      heatKind: heat === 'cast' ? 'cast' : 'landing',
      selectedId: params.get('event'),
    }
  }, [params, settings.defaultMapId, settings.defaultView])

  const update = useCallback(
    (patch: Partial<Record<'map' | 'team' | 'side' | 'agent' | 'ability' | 'player' | 'match' | 'rounds' | 'view' | 'heat' | 'event', string | null>>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(patch)) {
            if (value === null || value === '' || value === 'all') next.delete(key)
            else next.set(key, value)
          }
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  const reset = useCallback(() => {
    setParams((prev) => {
      const next = new URLSearchParams()
      const map = prev.get('map')
      const view = prev.get('view')
      if (map) next.set('map', map)
      if (view) next.set('view', view)
      return next
    }, { replace: true })
  }, [setParams])

  return { state, update, reset }
}
