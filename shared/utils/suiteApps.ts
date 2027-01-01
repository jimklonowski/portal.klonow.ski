// The suite's app registry: every app on the domain, live or planned. The page (app/pages/index.vue)
// is drawn from this list, so adding an app is an entry here plus, for a live one, its logo at
// public/logos/<id>.svg. A new color is the one thing that needs the base layer: an accent in its
// themePresets.ts, and a release of it.
//
// No imports: AccentId is auto-imported from the layer by Nuxt, and node (tests/) strips the type.

export interface SuiteApp {
  /** The subdomain, and the logo's file name. */
  id: string
  /** A word or two for what it is: the card's label. */
  label: string
  /** One sentence, shown on the card. Live apps only. */
  description?: string
  status: 'live' | 'planned'
  /** The accent the app wears; its card wears it too. */
  accent: AccentId
  /** Behind a sign-in. The page does not fetch a gated app ahead of the click that opens it. */
  gated?: boolean
}

export const SUITE_APPS: readonly SuiteApp[] = [
  {
    id: 'jim',
    label: 'Health',
    description: 'Personal health terminal — bloodwork, body composition, training, and protocol tracking.',
    status: 'live',
    accent: 'phosphor'
  },
  {
    id: 'weather',
    label: 'Weather',
    description: 'Fast, ad-free weather: current conditions, hourly and 10-day forecasts, radar and official alerts.',
    status: 'live',
    accent: 'ice'
  },
  {
    id: 'markets',
    label: 'Markets',
    description: 'Markets at a glance: index and metal funds, rates and inflation, your own watchlist, and a full-screen chart for any symbol.',
    status: 'live',
    accent: 'amber'
  },
  {
    id: 'news',
    label: 'News',
    description: 'News by story, not by outlet: each event with every newsroom\'s own headline, where those newsrooms sit from left to right, and links to the originals.',
    status: 'live',
    accent: 'indigo'
  },
  {
    id: 'family',
    label: 'Family',
    description: 'The family tree as a fan chart you can walk, with its documents, a timeline and a map. Family only: it opens with the family PIN.',
    status: 'live',
    accent: 'rose',
    gated: true
  },
  {
    id: 'photocraft',
    label: 'Photo',
    description: 'An image editor in the browser: layers, masks, type and real PSD files. PhotoCraft, the open-source editor, hosted here; nothing you open leaves your device.',
    status: 'live',
    accent: 'violet'
  },
  {
    id: 'vectorcraft',
    label: 'Vector',
    description: 'A vector illustration app in the browser: pen and shapes, type, and real SVG and PDF files. VectorCraft, the open-source editor, hosted here; nothing you open leaves your device.',
    status: 'live',
    accent: 'teal'
  },
  {
    id: 'lightcraft',
    label: 'Light',
    description: 'A photo library and raw developer in the browser: non-destructive edits, masks, curves and color grading, on real raw files. LightCraft, the open-source app, hosted here; your photos stay in your browser.',
    status: 'live',
    accent: 'lime'
  },
  ...['tools', 'ai', 'space']
    .map((id): SuiteApp => ({ id, label: id, status: 'planned', accent: 'phosphor' }))
]

/** The app's logo, in public/logos. */
export function suiteLogo(app: Pick<SuiteApp, 'id'>): string {
  return `/logos/${app.id}.svg`
}
