import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { BottomSheet, type SheetSnap } from '../components/BottomSheet'
import { LocateIcon } from '../components/icons'
import {
  PostalCodeForm,
  RADIUS_OPTIONS_KM,
  SearchBar,
  StationCard,
  StationCardSkeleton,
  StationList,
  StationListSkeleton,
  StationMap,
  WelcomeScreen,
  useFuels,
  useGeolocation,
  useStations,
  type Coordinates,
  type MapInsets,
  type SearchArea,
} from '../features/stations'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { usePersistentState } from '../hooks/usePersistentState'

const DESKTOP_QUERY = '(min-width: 900px)'
const DESKTOP_PANEL_WIDTH = 400
const MAX_RADIUS = RADIUS_OPTIONS_KM[RADIUS_OPTIONS_KM.length - 1]

const isFuelCode = (value: unknown): value is string => typeof value === 'string' && /^[A-Za-z0-9_]{1,12}$/.test(value)
const isRadius = (value: unknown): value is number =>
  typeof value === 'number' && (RADIUS_OPTIONS_KM as readonly number[]).includes(value)

/** Recherche partagée dans l'URL : ?cp=4000&fuel=GO&r=5 (jamais les coordonnées GPS). */
function readUrl() {
  const params = new URLSearchParams(window.location.search)
  const cp = params.get('cp')
  return {
    postalCode: cp && /^\d{4}$/.test(cp) ? cp : null,
    fuel: params.get('fuel') ?? undefined,
    radius: params.has('r') ? Number(params.get('r')) : undefined,
  }
}

export function HomePage() {
  const [url] = useState(readUrl)
  const [fuel, setFuel] = usePersistentState('pompe.fuel', 'E10', isFuelCode, url.fuel)
  const [radiusKm, setRadiusKm] = usePersistentState('pompe.radius', 5, isRadius, url.radius)
  const [area, setArea] = useState<SearchArea | null>(() =>
    url.postalCode ? { postalCode: url.postalCode } : null,
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [snap, setSnap] = useState<SheetSnap>('peek')

  const desktop = useMediaQuery(DESKTOP_QUERY)
  const dark = useMediaQuery('(prefers-color-scheme: dark)')
  const { fuels } = useFuels()

  const searchAround = useCallback((coordinates: Coordinates) => {
    setSelectedId(null)
    setSnap('peek')
    setArea({ coordinates })
  }, [])
  const { state: geo, locate } = useGeolocation(searchAround)
  const { data, loading, error, retry } = useStations(area, fuel, radiusKm)

  // L'URL suit la recherche, pour pouvoir la partager ou recharger la page.
  useEffect(() => {
    const params = new URLSearchParams()
    if (area && 'postalCode' in area) {
      params.set('cp', area.postalCode)
      params.set('fuel', fuel)
      params.set('r', String(radiusKm))
    }
    const query = params.toString()
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname)
  }, [area, fuel, radiusKm])

  const changeSearch = (update: () => void) => {
    setSelectedId(null)
    update()
  }
  const searchPostalCode = (postalCode: string) =>
    changeSearch(() => {
      setSnap('peek')
      setArea({ postalCode })
    })

  if (!area) {
    return (
      <WelcomeScreen
        fuels={fuels}
        fuel={fuel}
        onFuelChange={setFuel}
        onLocate={locate}
        locating={geo.status === 'loading'}
        geoError={geo.status === 'error' ? geo.message : null}
        onPostalCode={searchPostalCode}
      />
    )
  }

  const stations = data?.stations ?? []
  const cheapest = data?.cheapest ?? null
  const selected = stations.find((s) => s.id === selectedId) ?? null
  const featured = selected ?? cheapest

  const placeLabel = data && !data.origin ? ` · ${data.location.name}` : ''
  const eyebrow =
    selected && selected.id !== cheapest?.id
      ? 'Station sélectionnée'
      : `La moins chère · ${stations.length} station${stations.length > 1 ? 's' : ''}${placeLabel}`

  const selectStation = (id: string) => {
    setSelectedId(id)
    if (!desktop) setSnap('peek')
  }

  let header: ReactNode = null
  if (error) {
    header = (
      <div className="notice is-error" role="alert">
        <p>{error}</p>
        <div className="notice-actions">
          <button type="button" className="button tinted" onClick={retry}>
            Réessayer
          </button>
        </div>
        <PostalCodeForm onSubmit={searchPostalCode} />
      </div>
    )
  } else if (!data) {
    header = <StationCardSkeleton />
  } else if (!featured) {
    header = (
      <div className="notice">
        <p className="notice-title">Aucune station trouvée</p>
        <p className="secondary">Personne ne vend ce carburant dans un rayon de {data.radiusKm} km.</p>
        {data.radiusKm < MAX_RADIUS && (
          <div className="notice-actions">
            <button type="button" className="button primary" onClick={() => changeSearch(() => setRadiusKm(MAX_RADIUS))}>
              Élargir à {MAX_RADIUS} km
            </button>
          </div>
        )}
      </div>
    )
  } else {
    header = (
      <StationCard
        station={featured}
        cheapestPrice={cheapest?.price ?? featured.price}
        eyebrow={eyebrow}
        onClose={selected && selected.id !== cheapest?.id ? () => setSelectedId(null) : undefined}
      />
    )
  }

  const list =
    !data && loading ? (
      <StationListSkeleton />
    ) : stations.length > 1 && cheapest ? (
      <StationList stations={stations} cheapestPrice={cheapest.price} selectedId={selectedId} onSelect={selectStation} />
    ) : null

  const geoNotice = geo.status === 'error' && <div className="toast is-error" role="alert">{geo.message}</div>
  const loadingPill = loading && data && <div className="toast">Recherche…</div>

  const searchBar = (
    <SearchBar
      fuels={fuels}
      fuel={fuel}
      onFuelChange={(code) => changeSearch(() => setFuel(code))}
      radiusKm={radiusKm}
      onRadiusChange={(km) => changeSearch(() => setRadiusKm(km))}
      onBack={() => changeSearch(() => setArea(null))}
      onLocate={desktop ? locate : undefined}
      locating={geo.status === 'loading'}
    />
  )

  const insets: MapInsets = desktop
    ? { top: 16, right: 16, bottom: 16, left: DESKTOP_PANEL_WIDTH + 32 }
    : { top: 72, right: 0, bottom: snap === 'peek' ? 240 : Math.round(window.innerHeight * 0.5), left: 0 }

  const map = (
    <StationMap
      origin={data?.origin ?? null}
      stations={stations}
      cheapestId={cheapest?.id ?? null}
      selectedId={selectedId}
      onSelect={selectStation}
      insets={insets}
      dark={dark}
      desktop={desktop}
    />
  )

  if (desktop) {
    return (
      <div className="search-screen is-desktop">
        {map}
        <aside className="side-panel glass" aria-label="Résultats">
          {searchBar}
          <div className="side-panel-scroll">
            {header}
            {list}
          </div>
        </aside>
        <div className="toasts">
          {geoNotice}
          {loadingPill}
        </div>
      </div>
    )
  }

  return (
    <div className="search-screen">
      {map}
      <div className="top-bar glass">{searchBar}</div>
      <div className="toasts">
        {geoNotice}
        {loadingPill}
      </div>
      <BottomSheet
        snap={snap}
        onSnapChange={setSnap}
        label="Résultats"
        header={header}
        floating={
          <button
            type="button"
            className={`fab glass${geo.status === 'loading' ? ' is-busy' : ''}`}
            onClick={locate}
            disabled={geo.status === 'loading'}
            aria-label="Me localiser"
          >
            <LocateIcon />
          </button>
        }
      >
        {list}
      </BottomSheet>
    </div>
  )
}
