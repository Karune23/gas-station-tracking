import { useEffect, useRef } from 'react'
import { formatDistance, formatPrice, formatPriceDelta, formatUpdateDate } from '../../../utils/format'
import type { Station } from '../types'
import { StationLogo } from './StationLogo'

interface Props {
  stations: Station[]
  cheapestPrice: number
  selectedId: string | null
  onSelect: (id: string) => void
}

/** Liste groupée façon réglages iOS, triée du moins cher au plus cher. */
export function StationList({ stations, cheapestPrice, selectedId, onSelect }: Props) {
  const listRef = useRef<HTMLOListElement>(null)

  // Une station touchée sur la carte défile jusqu'à sa ligne. On fait défiler seulement le conteneur
  // de la liste : scrollIntoView ferait aussi défiler l'écran entier et cacherait la barre du haut.
  useEffect(() => {
    if (!selectedId || !listRef.current) return
    const row = listRef.current.querySelector<HTMLElement>(`[data-station-id="${CSS.escape(selectedId)}"]`)
    const scroller = listRef.current.closest<HTMLElement>('.sheet-content, .side-panel-scroll')
    if (!row || !scroller) return
    const rowBox = row.getBoundingClientRect()
    const viewBox = scroller.getBoundingClientRect()
    // Le panneau mobile dépasse sous l'écran quand il n'est pas plein : on s'arrête au bas de l'écran.
    const viewBottom = Math.min(viewBox.bottom, window.innerHeight)
    if (rowBox.top < viewBox.top) {
      scroller.scrollBy({ top: rowBox.top - viewBox.top - 12, behavior: 'smooth' })
    } else if (rowBox.bottom > viewBottom) {
      scroller.scrollBy({ top: rowBox.bottom - viewBottom + 12, behavior: 'smooth' })
    }
  }, [selectedId])

  return (
    <section className="list-section">
      <h3 className="list-title">Toutes les stations</h3>
      <ol className="grouped-list" ref={listRef}>
        {stations.map((station, index) => {
          const delta = station.price - cheapestPrice
          const isCheapest = delta < 0.0005
          return (
            <li key={station.id} data-station-id={station.id}>
              <button
                type="button"
                className="list-row"
                aria-current={station.id === selectedId ? 'true' : undefined}
                onClick={() => onSelect(station.id)}
              >
                <span className={`rank${isCheapest ? ' is-cheapest' : ''}`}>{index + 1}</span>
                <StationLogo station={station} size={36} />
                <span className="list-row-text">
                  <span className="list-row-title">{station.name}</span>
                  <span className="secondary">
                    {formatDistance(station.distanceKm)} · {station.city} · {formatUpdateDate(station.updatedAt)}
                  </span>
                </span>
                <span className="list-row-price">
                  <strong className={isCheapest ? 'is-cheapest' : undefined}>{formatPrice(station.price)}</strong>
                  <span className="secondary">{formatPriceDelta(delta)}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export function StationListSkeleton() {
  return (
    <section className="list-section" aria-hidden="true">
      <div className="skeleton" style={{ width: 140, height: 12, margin: '0 4px 10px' }} />
      <div className="grouped-list">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="list-row">
            <div className="skeleton" style={{ width: 24, height: 24, borderRadius: 999 }} />
            <div className="skeleton" style={{ width: 36, height: 36, borderRadius: 10 }} />
            <div className="list-row-text">
              <div className="skeleton" style={{ width: '65%', height: 14 }} />
              <div className="skeleton" style={{ width: '45%', height: 10, marginTop: 6 }} />
            </div>
            <div className="skeleton" style={{ width: 64, height: 16 }} />
          </div>
        ))}
      </div>
    </section>
  )
}
