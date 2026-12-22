import { useEffect, useState } from 'react'
import { fetchFuels } from '../services/stationApi'
import type { FuelType } from '../types'

/** Liste des carburants proposés par le backend. */
export function useFuels() {
  const [fuels, setFuels] = useState<FuelType[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchFuels(controller.signal)
      .then(setFuels)
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Impossible de charger les carburants.')
      })
    return () => controller.abort()
  }, [])

  return { fuels, error }
}
