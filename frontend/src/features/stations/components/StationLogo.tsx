import { useState } from 'react'
import type { Station } from '../types'

/** Logo de la marque (CDN carbu.com), ou son initiale si l'image ne charge pas. */
export function StationLogo({ station, size = 40 }: { station: Station; size?: number }) {
  const [failed, setFailed] = useState(false)
  const initial = (station.brand || station.name).charAt(0).toUpperCase()

  return (
    <span className="station-logo" style={{ width: size, height: size }} aria-hidden="true">
      {station.logoUrl && !failed ? (
        <img src={station.logoUrl} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        initial
      )}
    </span>
  )
}
