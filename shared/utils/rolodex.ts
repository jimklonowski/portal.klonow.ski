// The rolodex's geometry: where every card of the wheel stands for a given turn of it. Pure
// arithmetic, so the page (app/components/AppRolodex.vue) draws the same wheel on the server as
// in the browser, and node can test it (tests/rolodex.test.mjs).
//
// The wheel holds one *bundle* per app: the app's own card, then a few blank leaves behind it.
// Seen from the front, the cards still to come lean back in a pack behind the open card, and the
// ones already turned hang forward in a pile. A card gets from the pack to the pile by falling
// through the gap between them; the wheel's turn is what tips it over.
//
// `pos` is the turn, in bundles: at a whole number n, card n (mod the count) is the open one.
// It is unbounded, so the wheel can keep turning the same way for ever.
//
// No imports: node (tests/) strips the types.

export interface RolodexShape {
  /** Blank cards behind each app's card. */
  leaves: number
  /** Degrees the open card leans back from upright. */
  lean: number
  /** Degrees forward of upright at which a turned card comes to rest. */
  fall: number
  /** Degrees between neighbours in the pack and in the pile. */
  step: number
  /** How long a card takes to fall, in bundles of turn. */
  window: number
  /** How long after the card in front of it a leaf lets go, in bundles of turn. */
  stagger: number
}

export const ROLODEX: RolodexShape = {
  leaves: 2,
  lean: 9,
  fall: 130,
  step: 5.5,
  window: 0.62,
  stagger: 0.16
}

export interface RolodexPose {
  /** Degrees forward of upright: negative leans back (the pack), past 90 hangs (the pile). */
  angle: number
  /** Bundles past the open position: negative is still to come. In [-count/2, count/2). */
  x: number
  /** How far through its fall, 0 to 1. */
  t: number
}

/** `n` brought into [0, m). */
export function rolodexMod(n: number, m: number): number {
  return ((n % m) + m) % m
}

/**
 * The shape for a wheel of `count` bundles: the default, with the cards packed closer when
 * there are so many that the pack and the pile would otherwise meet round the back.
 */
export function rolodexShape(count: number, shape: RolodexShape = ROLODEX): RolodexShape {
  const room = 360 - shape.lean - shape.fall - 20
  const step = Math.min(shape.step, room / (count * (shape.leaves + 1)))
  return { ...shape, step }
}

/**
 * A card's fall, from letting go (0) to at rest on the pile (1): slow over the top, faster all
 * the way down, then a small bounce off the pile.
 */
export function rolodexFall(t: number): number {
  if (t <= 0) return 0
  if (t >= 1) return 1
  const LAND = 0.8
  if (t < LAND) {
    const u = t / LAND
    return u * u * (1.6 - 0.6 * u)
  }
  const v = (t - LAND) / (1 - LAND)
  return 1 - 0.045 * Math.sin(Math.PI * v) * (1 - v)
}

/** Where leaf `leaf` (0 is the app's own card) of bundle `card` stands when the wheel is at `pos`. */
export function rolodexPose(count: number, pos: number, card: number, leaf: number, shape: RolodexShape = ROLODEX): RolodexPose {
  const per = shape.leaves + 1
  const bundle = per * shape.step
  const x = rolodexMod(pos - card - leaf / per + count / 2, count) - count / 2
  // A leaf lets go a little after the card in front of it, and well before its own slot comes
  // up: the bundle falls as a flutter, and all of it is down by the next whole number.
  const start = -leaf * (1 / per - shape.stagger)
  const t = Math.min(1, Math.max(0, (x - start) / shape.window))
  // In the pack it closes up on the open position as the wheel turns; on the pile it is buried
  // deeper by each card that lands after it. The fall blends the one into the other.
  const back = -shape.lean + Math.min(0, x) * bundle
  const front = shape.fall + Math.max(0, x - 1 / per) * bundle
  return { angle: back + (front - back) * rolodexFall(t), x, t }
}

/** The turn nearest `pos` at which bundle `card` is the open one: the short way round. */
export function rolodexNearest(count: number, pos: number, card: number): number {
  const from = Math.round(pos)
  const ahead = rolodexMod(card - from, count)
  return from + (ahead > count / 2 ? ahead - count : ahead)
}
