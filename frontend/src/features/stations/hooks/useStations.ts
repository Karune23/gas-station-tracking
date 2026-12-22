import { useCallback, useEffect, useState } from 'react'
import { fetchStations } from '../services/stationApi'
import type { SearchArea, StationSearchResult } from '../types'

interface Outcome {
  /** Recherche à laquelle ce résultat répond. */
  key: string
  data: StationSearchResult | null
  error: string | null
}

/** Recherche les stations dès que la zone, le carburant ou le rayon change. */
export function useStations(area: SearchArea | null, fuel: string, radiusKm: number) {
  const [attempt, setAttempt] = useState(0)
  const key = area ? JSON.stringify([area, fuel, radiusKm, attempt]) : null
  const [outcome, setOutcome] = useState<Outcome | null>(null)

  useEffect(() => {
    if (!area || !key) return
    const controller = new AbortController()

    fetchStations(area, fuel, radiusKm, controller.signal)
      .then((data) => setOutcome({ key, data, error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : 'Erreur inconnue.'
        setOutcome({ key, data: null, error: message })
      })

    return () => controller.abort()
  }, [area, fuel, radiusKm, key])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  const isCurrent = outcome !== null && outcome.key === key
  return {
    // On garde l'ancien résultat affiché pendant le chargement du nouveau.
    data: outcome?.data ?? null,
    loading: key !== null && !isCurrent,
    error: isCurrent ? outcome.error : null,
    retry,
  }
}
