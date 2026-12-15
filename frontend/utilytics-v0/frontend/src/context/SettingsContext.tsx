import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { MapId } from '@/types'

export type MapView = 'markers' | 'heatmap'

export interface Settings {
  defaultMapId: MapId
  defaultView: MapView
  showTrajectories: boolean
  markerScale: number
  heatmapIntensity: number
  showAreaLabels: boolean
}

const DEFAULT_SETTINGS: Settings = {
  defaultMapId: 'ascent',
  defaultView: 'markers',
  showTrajectories: true,
  markerScale: 1,
  heatmapIntensity: 1,
  showAreaLabels: true,
}

const SettingsContext = createContext<{
  settings: Settings
  update: (patch: Partial<Settings>) => void
  reset: () => void
} | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const value = useMemo(
    () => ({
      settings,
      update: (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })),
      reset: () => setSettings(DEFAULT_SETTINGS),
    }),
    [settings],
  )
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (!context) throw new Error('useSettings must be used inside SettingsProvider')
  return context
}
