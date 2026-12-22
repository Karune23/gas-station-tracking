import { useCallback, useState } from 'react'
import type { Coordinates } from '../types'

type GeolocationState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; position: Coordinates }
  | { status: 'error'; message: string }

function errorMessage(error: GeolocationPositionError): string {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return 'Tu as refusé la localisation. Entre plutôt un code postal.'
    case error.POSITION_UNAVAILABLE:
      return 'Ta position est introuvable. Entre plutôt un code postal.'
    case error.TIMEOUT:
      return 'La localisation a pris trop de temps. Réessaie ou entre un code postal.'
    default:
      return 'La localisation a échoué. Entre plutôt un code postal.'
  }
}

/** Position du navigateur, demandée seulement quand l'utilisateur clique (`locate`). */
export function useGeolocation(onLocated: (position: Coordinates) => void) {
  const [state, setState] = useState<GeolocationState>({ status: 'idle' })

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setState({ status: 'error', message: "Ton navigateur ne permet pas la localisation." })
      return
    }
    setState({ status: 'loading' })
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const position = { lat: coords.latitude, lng: coords.longitude }
        setState({ status: 'success', position })
        onLocated(position)
      },
      (error) => setState({ status: 'error', message: errorMessage(error) }),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    )
  }, [onLocated])

  return { state, locate }
}
