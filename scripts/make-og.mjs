// Draws the link-preview picture: public/og/home.png, what a messaging app shows beside a link
// to klonow.ski. One picture, because the site is one page.
//
//   pnpm og          after a change to this script, to the words, to the app list or to the theme
//
// The frame, the colors and the type are the suite's, from the base layer
// (`@klonowski/base/card`; it needs this app's `fontkit` and `sharp`). What is the portal's own
// is here: the words, and the page's rotary card file drawn flat, a tab and a key per app in the
// app's accent (shared/utils/suiteApps.ts), open at a card that carries the site's mark
// (public/favicon.svg).
import { mkdirSync } from 'node:fs'
import { CARD_LEFT, fitSize, measure, mix, setText, suiteCard, suiteColors, suiteMono, writeCard } from '@klonowski/base/card'
import { SUITE_APPS } from '../shared/utils/suiteApps.ts'

const here = path => new URL(`../${path}`, import.meta.url)

// The portal wears the suite's default accent (it has no app.config.ts of its own).
const color = suiteColors('phosphor')
const mono = suiteMono()
const bg = color('bg')
/** An app's accent, as its own card shows it. */
const accentOf = app => suiteColors(app.accent)('accent')

const rect = (x, y, w, h, attrs) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`

// ---- the card file ------------------------------------------------------------------------
// As the page draws it (app/components/AppRolodex.vue), seen from the front: the pack's tabs
// standing behind the open card, the hub and its two knobs under it, and the housing's wall
// with a key per app.

/** The open card's box; everything else is placed from it. */
const FILE = { x: 800, y: 214, w: 280, h: 160 }
/** How many cards of the pack show behind the open one, and how far each stands above the last. */
const PACK = 3
const RISE = 14
const TAB = { w: 58, h: 20 }

/** A card's tab, in its app's accent: four columns of them across the card's top, as on the page. */
function tab(app, index, top) {
  const ink = accentOf(app)
  const x = FILE.x + 12 + (index % 4) * ((FILE.w - 24 - TAB.w) / 3)
  return rect(x, top - TAB.h, TAB.w, TAB.h + 1, `fill="${mix(ink, bg, 0.16)}" stroke="${mix(ink, bg, 0.5)}"`)
    + rect(x + 10, top - TAB.h + 8, TAB.w - 20, 4, `fill="${ink}"`)
}

function pack() {
  let out = ''
  for (let k = PACK; k >= 1; k--) {
    const app = SUITE_APPS[k % SUITE_APPS.length]
    const top = FILE.y - k * RISE
    // Farther back is narrower and darker.
    out += tab(app, k, top)
      + rect(FILE.x + 3 * k, top, FILE.w - 6 * k, FILE.h, `fill="${mix(color('raised'), color('pupil'), 1 - 0.18 * k)}" stroke="${color('line-accent')}"`)
  }
  return out
}

/** The site's mark, as the favicon draws it on a 24-unit grid: a shell prompt and its cursor. */
function mark(x, y, size) {
  return `<g transform="translate(${x} ${y}) scale(${size / 24})">`
    + `<path d="M5 7L10 12L5 17" fill="none" stroke="${color('accent')}" stroke-width="2.2" stroke-linecap="square" stroke-linejoin="miter"/>`
    + rect(12.5, 15.4, 6.5, 2.2, `fill="${color('hi')}"`)
    + '</g>'
}

function openCard() {
  const { x, y, w, h } = FILE
  const small = { size: 11, fill: color('muted'), tracking: 1.5 }
  const right = 'ROTARY FILE'
  return tab(SUITE_APPS[0], 0, y)
    + rect(x, y, w, h, `fill="${color('raised')}" stroke="${color('line-field')}"`)
    + mark(x + w / 2 - 66, y + 2, 132)
    + setText(mono, 'CARD 01', { ...small, x: x + 14, y: y + h - 14 })
    + setText(mono, right, { ...small, x: x + w - 14 - measure(mono, right, small.size, small.tracking), y: y + h - 14 })
    // The two slots the card is hung on the hub's rails by.
    + [0.22, 0.78].map(at => rect(x + w * at - 10, y + h - 8, 20, 9, `fill="${bg}" stroke="${color('line-accent')}"`)).join('')
}

/** The hub under the cards: the axle, the drum with its two rails, a knob at each end. */
function hub() {
  const { x, w } = FILE
  const axis = FILE.y + FILE.h + 38
  const metal = color('line-accent')
  const steel = color('line-field')
  const dark = share => mix(metal, color('pupil'), 1 - share)
  const knob = (kx) => {
    const top = axis - 38
    let ridges = ''
    for (let ry = top + 5; ry < top + 74; ry += 6) ridges += rect(kx + 1, ry, 20, 2, `fill="${steel}"`)
    return rect(kx, top, 22, 76, `fill="${color('raised')}" stroke="${steel}"`)
      + ridges
      // The shadow that rounds it: dark at the top and the foot.
      + rect(kx + 1, top + 1, 20, 74, 'fill="url(#round)"')
  }
  return '<defs>'
    + `<linearGradient id="drum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark(0.45)}"/><stop offset="0.22" stop-color="${mix(color('glint'), metal, 0.08)}"/><stop offset="0.55" stop-color="${dark(0.4)}"/><stop offset="1" stop-color="${dark(0.78)}"/></linearGradient>`
    + `<linearGradient id="rail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${metal}"/><stop offset="0.24" stop-color="${mix(color('glint'), steel, 0.22)}"/><stop offset="0.55" stop-color="${metal}"/><stop offset="1" stop-color="${dark(0.6)}"/></linearGradient>`
    + `<linearGradient id="round" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color('pupil')}" stop-opacity="0.85"/><stop offset="0.28" stop-color="${color('pupil')}" stop-opacity="0"/><stop offset="0.58" stop-color="${color('pupil')}" stop-opacity="0"/><stop offset="1" stop-color="${color('pupil')}" stop-opacity="0.9"/></linearGradient>`
    + '</defs>'
    + rect(x - 20, axis - 5, w + 40, 10, 'fill="url(#rail)"')
    + rect(x + 12, axis - 28, w - 24, 56, `fill="url(#drum)" stroke="${metal}"`)
    + [0.22, 0.78].map(at => rect(x + w * at - 13, axis - 31, 26, 62, `fill="url(#rail)" stroke="${steel}"`)).join('')
    + knob(x - 42)
    + knob(x + w + 20)
}

/** The housing: a cheek at each side, and the front wall with its row of keys. */
function housing() {
  const { x, w } = FILE
  const top = FILE.y + FILE.h + 82
  const wall = { x: x - 14, y: top, w: w + 28, h: 56 }
  const size = 20
  const gap = (w - size * SUITE_APPS.length) / (SUITE_APPS.length - 1)
  const keys = SUITE_APPS.map((app, i) => {
    const kx = x + i * (size + gap)
    const ky = wall.y + 19
    if (app.status !== 'live') return rect(kx, ky, size, size, `fill="${bg}" stroke="${color('ghost')}" stroke-dasharray="3 3"`)
    const ink = accentOf(app)
    return rect(kx, ky, size, size, `fill="${i ? bg : mix(ink, bg, 0.16)}" stroke="${i ? mix(ink, bg, 0.5) : ink}"`)
      + rect(kx + 6, ky + 6, size - 12, size - 12, `fill="${ink}"`)
  }).join('')
  return [wall.x, wall.x + wall.w - 6].map(cx => rect(cx, top - 64, 6, 64, `fill="${color('raised')}" stroke="${color('line-accent')}"`)).join('')
    + rect(wall.x, wall.y, wall.w, wall.h, `fill="${color('raised')}" stroke="${color('line-accent')}"`)
    + rect(wall.x, wall.y - 1, wall.w, 2, `fill="${color('line-field')}"`)
    + keys
}

// ---- the words ----------------------------------------------------------------------------

/** The column left of the card file (its left knob) that the words may fill. */
const COLUMN = FILE.x - 42 - 28 - CARD_LEFT
const TITLE = 'klonow.ski'
const LINES = ['Jim Klonowski\'s apps: health, weather,', 'markets, and whatever comes next.']
const lineSize = Math.min(...LINES.map(line => fitSize(mono, line, 32, COLUMN)))

const body = pack() + openCard() + hub() + housing()
  + rect(CARD_LEFT, 238, 56, 5, `fill="${color('accent')}"`)
  + setText(mono, TITLE, { x: CARD_LEFT, y: 350, size: fitSize(mono, TITLE, 104, COLUMN), fill: color('hi') })
  + LINES.map((line, i) => setText(mono, line, { x: CARD_LEFT, y: 414 + i * 44, size: lineSize, fill: color('dim') })).join('')

// The header reads klonow.ski, as the page's own wordmark does: the portal is the bare domain.
const svg = suiteCard({ name: 'klonow', domain: 'ski', color, foot: 'One card per app \u00B7 no ads \u00B7 no tracking', body })

mkdirSync(here('public/og/'), { recursive: true })
const size = await writeCard(svg, here('public/og/home.png'))
console.log(`public/og/home.png  ${Math.round(size / 1024)} KB`)
