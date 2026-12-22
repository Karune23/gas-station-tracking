import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'

export type SheetSnap = 'peek' | 'half' | 'full'

const ORDER: SheetSnap[] = ['peek', 'half', 'full']
const FULL_RATIO = 0.9
const HALF_RATIO = 0.5
/** Déplacement minimal avant de considérer le geste comme un glissement (et pas un tap). */
const DRAG_THRESHOLD_PX = 6
/** Projection de l'élan : plus on lâche vite, plus le panneau va loin. */
const MOMENTUM_MS = 180

interface Props {
  snap: SheetSnap
  onSnapChange: (snap: SheetSnap) => void
  /** Partie toujours visible (position repliée) et qui sert de poignée. */
  header: ReactNode
  children: ReactNode
  /** Élément posé juste au-dessus du panneau (ex. bouton « Me localiser »). */
  floating?: ReactNode
  label: string
}

interface DragState {
  startY: number
  startOffset: number
  lastY: number
  lastTime: number
  velocity: number
  active: boolean
}

/** Panneau du bas, façon app de cartes, avec trois positions : replié, mi-hauteur, plein. */
export function BottomSheet({ snap, onSnapChange, header, children, floating, label }: Props) {
  const sheetRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const safeAreaRef = useRef<HTMLDivElement>(null)
  const drag = useRef<DragState | null>(null)

  const [viewportHeight, setViewportHeight] = useState(() => window.innerHeight)
  const [peekHeight, setPeekHeight] = useState(180)

  useEffect(() => {
    const onResize = () => setViewportHeight(window.innerHeight)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // La position repliée montre exactement l'en-tête (+ la zone de la barre d'accueil iPhone).
  useLayoutEffect(() => {
    const headerEl = headerRef.current
    const safeEl = safeAreaRef.current
    if (!headerEl || !safeEl) return
    const measure = () => setPeekHeight(headerEl.offsetHeight + safeEl.offsetHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(headerEl)
    return () => observer.disconnect()
  }, [])

  const sheetHeight = Math.round(viewportHeight * FULL_RATIO)
  const visibleHeight: Record<SheetSnap, number> = {
    peek: Math.min(peekHeight, sheetHeight),
    half: Math.min(Math.max(Math.round(viewportHeight * HALF_RATIO), peekHeight + 120), sheetHeight),
    full: sheetHeight,
  }
  const offsetFor = (target: SheetSnap) => sheetHeight - visibleHeight[target]
  const offset = offsetFor(snap)
  const maxOffset = offsetFor('peek')

  const applyOffset = (value: number) => {
    sheetRef.current?.style.setProperty('--sheet-offset', `${value}px`)
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    drag.current = {
      startY: event.clientY,
      startOffset: offset,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
      active: false,
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (!state) return
    const delta = event.clientY - state.startY
    if (!state.active) {
      if (Math.abs(delta) < DRAG_THRESHOLD_PX) return
      state.active = true
      event.currentTarget.setPointerCapture(event.pointerId)
      sheetRef.current?.classList.add('is-dragging')
    }
    const elapsed = Math.max(event.timeStamp - state.lastTime, 1)
    state.velocity = (event.clientY - state.lastY) / elapsed
    state.lastY = event.clientY
    state.lastTime = event.timeStamp
    // Les mises à jour passent par le DOM : pas de rendu React pendant le geste.
    applyOffset(clamp(state.startOffset + delta, 0, maxOffset))
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    const state = drag.current
    drag.current = null
    if (!state?.active) return
    sheetRef.current?.classList.remove('is-dragging')

    const current = clamp(state.startOffset + (event.clientY - state.startY), 0, maxOffset)
    const projected = current + state.velocity * MOMENTUM_MS
    const target = ORDER.reduce((best, candidate) =>
      Math.abs(offsetFor(candidate) - projected) < Math.abs(offsetFor(best) - projected) ? candidate : best,
    )
    applyOffset(offsetFor(target))
    onSnapChange(target)
  }

  const nextSnap = ORDER[(ORDER.indexOf(snap) + 1) % ORDER.length]

  return (
    <section
      ref={sheetRef}
      className="sheet"
      data-snap={snap}
      aria-label={label}
      style={{ height: sheetHeight, '--sheet-offset': `${offset}px` } as CSSProperties}
    >
      {floating && <div className="sheet-floating">{floating}</div>}

      <div
        ref={headerRef}
        className="sheet-header"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <button
          type="button"
          className="sheet-handle"
          aria-expanded={snap !== 'peek'}
          aria-label={snap === 'full' ? 'Réduire le panneau' : 'Agrandir le panneau'}
          onClick={() => onSnapChange(nextSnap)}
        >
          <span />
        </button>
        {header}
      </div>

      <div className="sheet-content" style={{ paddingBottom: offset }}>
        {children}
        <div ref={safeAreaRef} className="safe-area-bottom" />
      </div>
    </section>
  )
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}
