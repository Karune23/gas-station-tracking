import { useState } from 'react'
import welcomeBg from '../../../assets/welcome-bg.jpg'
import { LocateIcon } from '../../../components/icons'
import type { FuelType } from '../types'
import { BrandStrip } from './BrandStrip'
import { FuelChips } from './FuelSelector'
import { PostalCodeForm } from './PostalCodeForm'

interface Props {
  fuels: FuelType[]
  fuel: string
  onFuelChange: (code: string) => void
  onLocate: () => void
  locating: boolean
  geoError: string | null
  onPostalCode: (postalCode: string) => void
}

export function WelcomeScreen({ fuels, fuel, onFuelChange, onLocate, locating, geoError, onPostalCode }: Props) {
  const [showPostalCode, setShowPostalCode] = useState(false)
  // Si la localisation échoue, le code postal est proposé directement.
  const postalOpen = showPostalCode || geoError !== null

  return (
    <main className="welcome">
      <div className="welcome-bg" aria-hidden="true" style={{ backgroundImage: `url(${welcomeBg})` }} />
      <BrandStrip />
      <div className="welcome-inner">
        <h1 className="welcome-title">
          Le carburant le moins cher.
          <span className="gradient-text"> Juste à côté.</span>
        </h1>

        <div className="welcome-fuels">
          <p className="welcome-label">Ton carburant</p>
          {fuels.length > 0 ? (
            <FuelChips fuels={fuels} value={fuel} onChange={onFuelChange} />
          ) : (
            <div className="chips" aria-hidden="true">
              {[120, 110, 130, 100].map((width) => (
                <span key={width} className="skeleton chip-skeleton" style={{ width }} />
              ))}
            </div>
          )}
        </div>

        <div className="welcome-actions">
          <button type="button" className="button primary large" onClick={onLocate} disabled={locating}>
            <LocateIcon />
            {locating ? 'Localisation…' : 'Me localiser'}
          </button>
          {!postalOpen && (
            <button type="button" className="link-button" onClick={() => setShowPostalCode(true)}>
              ou entrer un code postal
            </button>
          )}
        </div>

        {geoError && (
          <p className="inline-error" role="alert">
            {geoError}
          </p>
        )}
        {postalOpen && <PostalCodeForm onSubmit={onPostalCode} autoFocus={showPostalCode} />}
      </div>
    </main>
  )
}
