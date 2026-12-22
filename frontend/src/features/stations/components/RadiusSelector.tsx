import type { CSSProperties } from 'react'
import { RADIUS_OPTIONS_KM } from '../types'

interface Props {
  value: number
  onChange: (radiusKm: number) => void
}

/** Contrôle segmenté 2 / 5 / 10 km. */
export function RadiusSelector({ value, onChange }: Props) {
  const index = Math.max(RADIUS_OPTIONS_KM.findIndex((km) => km === value), 0)

  return (
    <div
      className="segmented"
      role="radiogroup"
      aria-label="Rayon de recherche"
      style={{ '--segment-index': index, '--segment-count': RADIUS_OPTIONS_KM.length } as CSSProperties}
    >
      <span className="segmented-thumb" aria-hidden="true" />
      {RADIUS_OPTIONS_KM.map((km) => (
        <button
          key={km}
          type="button"
          role="radio"
          aria-checked={value === km}
          onClick={() => onChange(km)}
        >
          {km} km
        </button>
      ))}
    </div>
  )
}
