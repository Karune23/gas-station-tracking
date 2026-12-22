function isAppleDevice(): boolean {
  const ua = navigator.userAgent
  // Les iPad récents se présentent comme un Mac, mais ont un écran tactile.
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
}

/** Lien d'itinéraire en voiture : Plans sur iPhone/iPad, Google Maps ailleurs. */
export function directionsUrl(lat: number, lng: number): string {
  if (isAppleDevice()) {
    return `https://maps.apple.com/?daddr=${lat},${lng}&dirflg=d`
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`
}
