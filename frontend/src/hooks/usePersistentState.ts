import { useEffect, useState } from 'react'

/**
 * Comme useState, mais la valeur est gardée dans localStorage entre deux visites.
 * `isValid` écarte une valeur enregistrée devenue invalide.
 * `override` (ex. valeur lue dans l'URL) passe avant la valeur enregistrée.
 */
export function usePersistentState<T>(
  key: string,
  initialValue: T | (() => T),
  isValid: (value: unknown) => value is T,
  override?: unknown,
) {
  const [value, setValue] = useState<T>(() => {
    if (isValid(override)) return override
    try {
      const stored = localStorage.getItem(key)
      if (stored !== null) {
        const parsed: unknown = JSON.parse(stored)
        if (isValid(parsed)) return parsed
      }
    } catch {
      // localStorage indisponible (navigation privée) ou valeur corrompue.
    }
    return initialValue instanceof Function ? initialValue() : initialValue
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Sans stockage, la valeur vit seulement le temps de la visite.
    }
  }, [key, value])

  return [value, setValue] as const
}
