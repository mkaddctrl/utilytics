import type { Dataset } from '@/types'
import { generateDataset } from '@/data/generateDataset'

/*
 * Data access layer.
 *
 * Every UI component reads data through this module (via DataProvider), never from
 * `src/data` directly. To connect the future FastAPI backend, set VITE_API_BASE_URL
 * (e.g. http://localhost:8000/api) and make the backend return the `Dataset` shape
 * defined in `src/types`. Finer-grained endpoints (/matches, /events?map=...) can be
 * added here later without touching the pages.
 */

export const API_BASE_URL: string | undefined = import.meta.env.VITE_API_BASE_URL

export type DataSourceKind = 'mock' | 'api'

export const dataSource: DataSourceKind = API_BASE_URL ? 'api' : 'mock'

export async function fetchDataset(signal?: AbortSignal): Promise<Dataset> {
  if (API_BASE_URL) {
    const response = await fetch(`${API_BASE_URL}/dataset`, { signal })
    if (!response.ok) throw new Error(`API responded with ${response.status}`)
    return (await response.json()) as Dataset
  }

  // Simulated latency keeps loading states honest while using local mock data.
  await new Promise((resolve) => setTimeout(resolve, 300))
  return generateDataset()
}
