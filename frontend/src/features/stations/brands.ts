/** Logos servis par le CDN de carbu.com (le même que pour les logos des stations). */
const LOGO_BASE_URL = 'https://carbucomstatic-5141.kxcdn.com/brandLogo/'

export interface Brand {
  name: string
  /** Nom du fichier logo sur le CDN carbu.com. */
  logo: string
}

/** Marques les plus présentes en Belgique (relevé carbu.com : Liège, Bruxelles, Anvers, Gand, Charleroi). */
export const SUPPORTED_BRANDS: Brand[] = [
  { name: 'TotalEnergies', logo: '85_Logo_TotalEnergies.png' },
  { name: 'Q8', logo: 'q8.gif' },
  { name: 'Q8 Easy', logo: 'q8_easy.gif' },
  { name: 'Shell', logo: 'shell.gif' },
  { name: 'Shell Express', logo: '109_Shell_Express_Logo.png' },
  { name: 'Esso', logo: 'esso.gif' },
  { name: 'Esso Express', logo: 'esso_express.gif' },
  { name: 'Lukoil', logo: 'lukoil.gif' },
  { name: 'DATS 24', logo: 'dats24.gif' },
  { name: 'Texaco', logo: 'texaco.gif' },
  { name: 'Maes', logo: '46_MAES LOGO rgb.jpg' },
  { name: 'Gabriëls', logo: 'gabriels.gif' },
  { name: 'Avia', logo: 'avia.gif' },
  { name: 'Gulf', logo: 'gulf.gif' },
  { name: 'Octa+', logo: '57_logooctaplus.png' },
  { name: 'Power', logo: 'power.gif' },
]

export function brandLogoUrl(file: string): string {
  return LOGO_BASE_URL + encodeURIComponent(file)
}
