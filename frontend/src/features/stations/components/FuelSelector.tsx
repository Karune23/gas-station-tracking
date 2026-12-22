import { ChevronDownIcon, FuelIcon } from '../../../components/icons'
import type { FuelType } from '../types'

interface Props {
  fuels: FuelType[]
  value: string
  onChange: (code: string) => void
}

/** Pilule compacte qui ouvre le sélecteur natif (roue sur iOS). */
export function FuelPicker({ fuels, value, onChange }: Props) {
  return (
    <label className="fuel-picker">
      <FuelIcon className="fuel-picker-icon" />
      <span className="visually-hidden">Carburant</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} disabled={fuels.length === 0}>
        {fuels.length === 0 && <option value={value}>Carburant…</option>}
        {fuels.map((fuel) => (
          <option key={fuel.code} value={fuel.code}>
            {fuel.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="fuel-picker-chevron" />
    </label>
  )
}

/** Puces horizontales, pour l'écran d'accueil. */
export function FuelChips({ fuels, value, onChange }: Props) {
  return (
    <div className="chips" role="radiogroup" aria-label="Carburant">
      {fuels.map((fuel) => (
        <button
          key={fuel.code}
          type="button"
          role="radio"
          aria-checked={fuel.code === value}
          className="chip"
          onClick={() => onChange(fuel.code)}
        >
          {fuel.label}
        </button>
      ))}
    </div>
  )
}
