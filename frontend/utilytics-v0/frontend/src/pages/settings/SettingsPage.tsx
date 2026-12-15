import { Database, RotateCcw } from 'lucide-react'
import { Segmented, Select, Toggle } from '@/components/ui/Controls'
import { Panel } from '@/components/ui/Panel'
import { useData, useDataState } from '@/context/DataContext'
import { useSettings, type MapView } from '@/context/SettingsContext'
import { API_BASE_URL, dataSource } from '@/services/api'
import type { MapId } from '@/types'

export function SettingsPage() {
  const { settings, update, reset } = useSettings()
  const { dataset } = useData()
  const { reload } = useDataState()

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 lg:p-6">
      <Panel
        title="Map display"
        subtitle="Applies to the Map Analyzer workspace"
        actions={
          <button type="button" onClick={reset} className="flex items-center gap-1.5 text-xs text-muted hover:text-foreground">
            <RotateCcw aria-hidden className="size-3" /> Restore defaults
          </button>
        }
      >
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select<MapId>
              label="Default map"
              value={settings.defaultMapId}
              options={dataset.maps.map((m) => ({ value: m.id, label: m.name }))}
              onChange={(v) => update({ defaultMapId: v })}
            />
            <Segmented<MapView>
              label="Default view"
              value={settings.defaultView}
              onChange={(v) => update({ defaultView: v })}
              options={[
                { value: 'markers', label: 'Markers' },
                { value: 'heatmap', label: 'Heatmap' },
              ]}
            />
          </div>
          <Range
            label="Marker size"
            value={settings.markerScale}
            min={0.6}
            max={1.6}
            step={0.1}
            format={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => update({ markerScale: v })}
          />
          <Range
            label="Heatmap intensity"
            value={settings.heatmapIntensity}
            min={0.4}
            max={2}
            step={0.1}
            format={(v) => `${v.toFixed(1)}×`}
            onChange={(v) => update({ heatmapIntensity: v })}
          />
          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <Toggle
              label="Show cast-to-landing lines"
              description="Connect a cast point to its landing point when both are known."
              checked={settings.showTrajectories}
              onChange={(v) => update({ showTrajectories: v })}
            />
            <Toggle
              label="Show area labels"
              description="Display callout names such as A Main or Mid on the map."
              checked={settings.showAreaLabels}
              onChange={(v) => update({ showAreaLabels: v })}
            />
          </div>
        </div>
      </Panel>

      <Panel title="Data source">
        <div className="flex flex-col gap-3 text-sm">
          <div className="flex items-start gap-3">
            <Database aria-hidden className="mt-0.5 size-4 text-muted" />
            <div className="flex flex-col gap-1">
              <p className="text-foreground">
                {dataSource === 'mock' ? 'Local demo dataset (mock)' : 'Backend API'}
              </p>
              <p className="text-xs leading-relaxed text-muted text-pretty">
                {dataSource === 'mock'
                  ? 'Set VITE_API_BASE_URL to load data from a backend. The service layer in src/services/api.ts is the only file that needs to change.'
                  : `Loading from ${API_BASE_URL}`}
              </p>
              <p className="text-xs text-subtle">
                {dataset.matches.length} matches · {dataset.events.length} events · generated {new Date(dataset.generatedAt).toLocaleDateString('en-US')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={reload}
            className="self-start rounded-sm border border-border-strong px-3 py-1.5 text-xs text-foreground hover:border-accent hover:text-accent"
          >
            Reload dataset
          </button>
        </div>
      </Panel>
    </div>
  )
}

interface RangeProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  format: (v: number) => string
  onChange: (v: number) => void
}

function Range({ label, value, min, max, step, format, onChange }: RangeProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex justify-between">
        <span className="label-caps text-muted">{label}</span>
        <span className="text-xs text-foreground tabular-nums">{format(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-[var(--color-accent)]"
      />
    </label>
  )
}
