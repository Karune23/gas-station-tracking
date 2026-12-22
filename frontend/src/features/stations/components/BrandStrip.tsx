import { useState } from 'react'
import { SUPPORTED_BRANDS, brandLogoUrl, type Brand } from '../brands'

/** Bandeau des marques prises en charge, qui défile en continu. */
export function BrandStrip() {
  return (
    <section className="brand-strip">
      <p className="brand-strip-label" id="brands-label">
        Marques prises en charge
      </p>
      <div className="brand-strip-viewport">
        <div className="brand-strip-track">
          <ul className="brand-strip-list" aria-labelledby="brands-label">
            {SUPPORTED_BRANDS.map((brand) => (
              <BrandTile key={brand.name} brand={brand} />
            ))}
          </ul>
          {/* Copie pour que la boucle n'ait pas de coupure ; ignorée par les lecteurs d'écran. */}
          <ul className="brand-strip-list" aria-hidden="true">
            {SUPPORTED_BRANDS.map((brand) => (
              <BrandTile key={brand.name} brand={brand} decorative />
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function BrandTile({ brand, decorative = false }: { brand: Brand; decorative?: boolean }) {
  const [failed, setFailed] = useState(false)

  return (
    <li className="brand-tile">
      <span className="brand-tile-logo">
        {failed ? (
          <span className="brand-tile-initial">{brand.name.charAt(0)}</span>
        ) : (
          <img
            src={brandLogoUrl(brand.logo)}
            alt={decorative ? '' : brand.name}
            draggable={false}
            onError={() => setFailed(true)}
          />
        )}
      </span>
      <span className="brand-tile-name">{brand.name}</span>
    </li>
  )
}
