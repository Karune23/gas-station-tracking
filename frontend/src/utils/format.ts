const priceFormat = new Intl.NumberFormat('fr-BE', {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
})

const distanceFormat = new Intl.NumberFormat('fr-BE', { maximumFractionDigits: 1 })

/** 1.586 → "1,586 €/L" */
export function formatPrice(price: number): string {
  return `${priceFormat.format(price)} €/L`
}

/** 1.586 → "1,586" (sans unité, pour les pastilles de la carte) */
export function formatPriceShort(price: number): string {
  return priceFormat.format(price)
}

/** Écart avec la moins chère : 0.016 → "+0,016 €", 0 → "même prix". */
export function formatPriceDelta(delta: number): string {
  if (delta < 0.0005) return 'même prix'
  return `+${priceFormat.format(delta)} €`
}

/** 0.54 → "540 m", 2.94 → "2,9 km" */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`
  return `${distanceFormat.format(km)} km`
}

/** "2026-12-21" → "aujourd'hui", "hier" ou "le 19/12/2026". */
export function formatUpdateDate(isoDate: string | null): string {
  if (!isoDate) return 'date inconnue'
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const days = Math.round((today.getTime() - date.getTime()) / 86_400_000)
  if (days === 0) return "aujourd'hui"
  if (days === 1) return 'hier'
  return `le ${date.toLocaleDateString('fr-BE')}`
}
