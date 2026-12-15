import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Ability, Agent, Dataset, GameMap, Match, Player, Team } from '@/types'
import { fetchDataset } from '@/services/api'

export interface DataIndex {
  dataset: Dataset
  mapById: Map<string, GameMap>
  agentById: Map<string, Agent>
  abilityById: Map<string, Ability>
  teamById: Map<string, Team>
  playerById: Map<string, Player>
  matchById: Map<string, Match>
}

type DataState =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'ready'; index: DataIndex }

const DataContext = createContext<{ state: DataState; reload: () => void } | null>(null)

function buildIndex(dataset: Dataset): DataIndex {
  return {
    dataset,
    mapById: new Map(dataset.maps.map((m) => [m.id, m])),
    agentById: new Map(dataset.agents.map((a) => [a.id, a])),
    abilityById: new Map(dataset.agents.flatMap((a) => a.abilities.map((ab) => [ab.id, ab] as const))),
    teamById: new Map(dataset.teams.map((t) => [t.id, t])),
    playerById: new Map(dataset.players.map((p) => [p.id, p])),
    matchById: new Map(dataset.matches.map((m) => [m.id, m])),
  }
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DataState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchDataset(controller.signal)
      .then((dataset) => setState({ status: 'ready', index: buildIndex(dataset) }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({ status: 'error', error: error instanceof Error ? error.message : 'Unknown error' })
      })
    return () => controller.abort()
  }, [attempt])

  const value = useMemo(
    () => ({
      state,
      reload: () => {
        setState({ status: 'loading' })
        setAttempt((n) => n + 1)
      },
    }),
    [state],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useDataState() {
  const context = useContext(DataContext)
  if (!context) throw new Error('useDataState must be used inside DataProvider')
  return context
}

/** Use inside pages rendered after the dataset has loaded. */
export function useData(): DataIndex {
  const { state } = useDataState()
  if (state.status !== 'ready') throw new Error('Dataset not ready')
  return state.index
}
