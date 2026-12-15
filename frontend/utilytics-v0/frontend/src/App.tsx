import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { EmptyState, LoadingState } from '@/components/ui/States'
import { DataProvider, useDataState } from '@/context/DataContext'
import { SettingsProvider } from '@/context/SettingsContext'
import { DashboardPage } from '@/pages/dashboard/DashboardPage'
import { MapAnalyzerPage } from '@/pages/map-analyzer/MapAnalyzerPage'
import { MatchAnalysisPage } from '@/pages/match-analysis/MatchAnalysisPage'
import { ScoutingPage } from '@/pages/scouting/ScoutingPage'
import { SettingsPage } from '@/pages/settings/SettingsPage'

function DataGate() {
  const { state, reload } = useDataState()
  if (state.status === 'loading') return <LoadingState />
  if (state.status === 'error')
    return (
      <EmptyState
        title="Could not load dataset"
        description={state.error}
        action={
          <button type="button" onClick={reload} className="mt-2 rounded-sm border border-border-strong px-3 py-1.5 text-xs hover:border-accent hover:text-accent">
            Try again
          </button>
        }
        className="min-h-screen"
      />
    )
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="map" element={<MapAnalyzerPage />} />
        <Route path="matches" element={<MatchAnalysisPage />} />
        <Route path="scouting" element={<ScoutingPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <DataProvider>
          <DataGate />
        </DataProvider>
      </SettingsProvider>
    </BrowserRouter>
  )
}
