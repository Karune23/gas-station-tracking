import { ChevronLeftIcon, LocateIcon } from '../../../components/icons'
import type { FuelType } from '../types'
import { FuelPicker } from './FuelSelector'
import { RadiusSelector } from './RadiusSelector'

interface Props {
  fuels: FuelType[]
  fuel: string
  onFuelChange: (code: string) => void
  radiusKm: number
  onRadiusChange: (km: number) => void
  onBack: () => void
  /** Bouton de localisation intégré à la barre (sur ordinateur). */
  onLocate?: () => void
  locating?: boolean
}

export function SearchBar({ fuels, fuel, onFuelChange, radiusKm, onRadiusChange, onBack, onLocate, locating }: Props) {
  return (
    <div className="search-bar">
      <button type="button" className="icon-button" onClick={onBack} aria-label="Retour à l'accueil">
        <ChevronLeftIcon />
      </button>
      <FuelPicker fuels={fuels} value={fuel} onChange={onFuelChange} />
      <RadiusSelector value={radiusKm} onChange={onRadiusChange} />
      {onLocate && (
        <button
          type="button"
          className={`icon-button${locating ? ' is-busy' : ''}`}
          onClick={onLocate}
          disabled={locating}
          aria-label="Me localiser"
        >
          <LocateIcon />
        </button>
      )}
    </div>
  )
}
