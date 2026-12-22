import { CloseIcon, DirectionsIcon } from '../../../components/icons'
import { directionsUrl } from '../../../utils/directions'
import { formatDistance, formatPrice, formatPriceDelta, formatUpdateDate } from '../../../utils/format'
import type { Station } from '../types'
import { StationLogo } from './StationLogo'

interface Props {
  station: Station
  cheapestPrice: number
  /** Texte au-dessus du nom, ex. "La moins chère · 44 stations". */
  eyebrow: string
  /** Présent quand une autre station que la moins chère est sélectionnée. */
  onClose?: () => void
}

/** Carte vedette : la moins chère, ou la station touchée sur la carte / dans la liste. */
export function StationCard({ station, cheapestPrice, eyebrow, onClose }: Props) {
  const isCheapest = station.price <= cheapestPrice

  return (
    <article className={`station-card${isCheapest ? ' is-cheapest' : ''}`} aria-live="polite">
      <div className="station-card-top">
        <p className="eyebrow">{eyebrow}</p>
        {onClose && (
          <button type="button" className="icon-button small" onClick={onClose} aria-label="Revenir à la moins chère">
            <CloseIcon />
          </button>
        )}
      </div>

      <div className="station-card-main">
        <StationLogo station={station} size={44} />
        <div className="station-card-text">
          <h2>{station.name}</h2>
          <p className="secondary">
            {formatDistance(station.distanceKm)} · mis à jour {formatUpdateDate(station.updatedAt)}
          </p>
        </div>
        <div className="station-card-price">
          <strong>{formatPrice(station.price)}</strong>
          {!isCheapest && <span>{formatPriceDelta(station.price - cheapestPrice)}</span>}
        </div>
      </div>

      <div className="station-card-actions">
        <a className="button primary" href={directionsUrl(station.lat, station.lng)} target="_blank" rel="noreferrer">
          <DirectionsIcon /> Itinéraire
        </a>
      </div>
    </article>
  )
}

/** Version « squelette » pendant le premier chargement. */
export function StationCardSkeleton() {
  return (
    <div className="station-card" aria-hidden="true">
      <div className="skeleton" style={{ width: '40%', height: 12 }} />
      <div className="station-card-main">
        <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 12 }} />
        <div className="station-card-text">
          <div className="skeleton" style={{ width: '70%', height: 18 }} />
          <div className="skeleton" style={{ width: '50%', height: 12, marginTop: 8 }} />
        </div>
      </div>
      <div className="skeleton" style={{ width: '100%', height: 44, borderRadius: 980 }} />
    </div>
  )
}
