<template>
  <div class="flex flex-col gap-4 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)_17rem] lg:items-start lg:gap-3">
    <!-- The wheel. Every card is in the document; the arithmetic (shared/utils/rolodex.ts) turns
         each to where it stands, and the ones out of sight round the back are not drawn. -->
    <!-- On a phone it runs to the screen's edges (out of the page's side margins): a card needs
         the width. -->
    <section
      class="rx -mx-4 sm:mx-0 lg:col-start-2 lg:row-start-1"
      aria-label="The apps, on a rotary card file"
      :style="{ '--rx-pos': pos, '--fit': fit }"
    >
      <div
        ref="stage"
        class="rx-stage"
        @pointerdown="onDown"
        @pointermove="onMove"
        @pointerup="onUp"
        @pointercancel="onUp"
        @click.capture="onClickCapture"
      >
        <!-- What a press lands on where the wheel has nothing to press: see .rx-pad. -->
        <div class="rx-pad" />
        <div class="rx-world">
          <ul class="rx-cards">
            <!-- A card wears its app's accent: data-accent re-points every color token for the
                 subtree (themes.css), so nothing below names a color of its own. The leaves
                 behind it wear it too. -->
            <li
              v-for="c in cards"
              :key="c.key"
              class="rx-card"
              :class="c.open && 'rx-open'"
              :data-accent="c.app.accent"
              :aria-hidden="c.leaf || !c.open ? 'true' : undefined"
              :style="c.style"
              @click="onCard(c)"
            >
              <template v-if="!c.leaf">
                <!-- The index tab: the part of a card that shows while it waits in the pack.
                     For a pointer only: the index below is what a keyboard and a screen reader
                     use. -->
                <button
                  type="button"
                  tabindex="-1"
                  class="rx-tab"
                  :class="c.app.status === 'planned' && 'rx-planned'"
                  :style="{ '--rx-col': c.card % 4 }"
                  @click.stop="goTo(c.card)"
                >
                  {{ c.app.label }}
                </button>

                <div
                  class="rx-face @container"
                  :class="c.app.status === 'planned' && 'rx-planned'"
                >
                  <template v-if="c.app.status === 'live'">
                    <div class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 px-4 pt-3.5 @md:items-start @md:gap-x-5.5 @md:px-7.5 @md:pt-6.5">
                      <AppLogo
                        :app="c.app"
                        draggable="false"
                        class="size-11 @md:size-18 @md:row-span-3"
                      />
                      <div class="min-w-0 flex flex-col gap-0.5 @md:gap-2">
                        <div class="tui-label flex items-center gap-2 leading-snug">
                          <span class="flex-1">{{ c.app.label }}</span>
                          <span class="text-accent normal-case tracking-[0.04em]">live</span>
                        </div>
                        <!-- The one link of the card; its ::after covers the whole card, so a tap
                             anywhere on the open card opens the app. A plain <a>: it is another
                             origin. `data-prefetch` marks it for the page's speculation rules.
                             Only the open card's link can be reached. -->
                        <a
                          :href="suiteUrl(c.app.id)"
                          :data-prefetch="c.app.gated ? undefined : ''"
                          :tabindex="c.open ? undefined : -1"
                          draggable="false"
                          class="after:absolute after:inset-0"
                          :class="!c.open && 'pointer-events-none'"
                        >
                          <!-- Sized by the card's own width so that the longest address in the
                               registry fits on one line: the card's width (100cqi) less what
                               stands beside the name (padding, logo, gap, and a hair), shared out
                               among that address's characters (`--fit`). Never larger than the
                               size the design gives the name. -->
                          <SuiteWordmark
                            :name="c.app.id"
                            class="leading-tight whitespace-nowrap text-[clamp(0.6875rem,calc((100cqi-5.625rem)/var(--fit)),calc(17px*var(--type-scale-display)))] @md:text-[clamp(0.6875rem,calc((100cqi-9.75rem)/var(--fit)),calc(28px*var(--type-scale-display)))]"
                          />
                        </a>
                      </div>
                      <p class="col-span-2 text-small leading-normal @md:col-span-1 @md:col-start-2 @md:text-prose @md:leading-[1.6]">
                        {{ c.app.description }}
                      </p>
                      <span
                        aria-hidden="true"
                        class="hidden text-accent @md:col-start-2 @md:block"
                      >open →</span>
                    </div>
                    <!-- A full-width button on a narrow card. Not a second link: the name above
                         is, and this is its visible affordance. It lies over the link's cover, so
                         it lets a press through to it (as the card's foot below does). -->
                    <span
                      aria-hidden="true"
                      class="pointer-events-none absolute inset-x-4 bottom-4 flex h-9 items-center justify-center bg-accent text-bg text-label font-medium tracking-widest uppercase @md:hidden"
                    >open →</span>
                  </template>
                  <div
                    v-else
                    class="flex flex-col gap-1 px-4 pt-3.5 @md:gap-2 @md:px-7.5 @md:pt-6.5"
                  >
                    <div class="tui-label leading-snug">
                      Planned
                    </div>
                    <span class="num-display leading-tight whitespace-nowrap text-dim text-[clamp(0.6875rem,calc((100cqi-2.125rem)/var(--fit)),calc(17px*var(--type-scale-display)))] @md:text-[clamp(0.6875rem,calc((100cqi-3.875rem)/var(--fit)),calc(28px*var(--type-scale-display)))]">{{ c.app.id }}<span class="text-faint">.{{ SUITE_DOMAIN }}</span></span>
                    <p class="text-muted">
                      Reserved. Nothing on this card yet.
                    </p>
                  </div>
                  <div
                    aria-hidden="true"
                    class="tui-label pointer-events-none absolute inset-x-7.5 bottom-3.5 hidden justify-between text-ghost @md:flex"
                  >
                    <span>Card {{ pad(c.card + 1) }}</span>
                    <span>{{ SUITE_DOMAIN }} rotary file</span>
                  </div>
                  <span class="rx-notch rx-notch-l" />
                  <span class="rx-notch rx-notch-r" />
                  <span class="rx-shade" />
                </div>
              </template>
              <div
                v-else
                class="rx-face rx-ruled"
              >
                <span class="rx-notch rx-notch-l" />
                <span class="rx-notch rx-notch-r" />
                <span class="rx-shade" />
              </div>
              <div class="rx-face rx-back rx-ruled">
                <span class="rx-shade" />
              </div>
            </li>
          </ul>

          <div class="rx-axle" />
          <div class="rx-drum">
            <span class="rx-rail rx-rail-l" />
            <span class="rx-rail rx-rail-r" />
          </div>
          <button
            type="button"
            class="rx-knob rx-knob-l"
            aria-label="Previous card"
            @click="step(-1)"
          />
          <button
            type="button"
            class="rx-knob rx-knob-r"
            aria-label="Next card"
            @click="step(1)"
          />
        </div>

        <div class="rx-cheek rx-cheek-l" />
        <div class="rx-cheek rx-cheek-r" />

        <!-- The housing's front wall: what hides the underside of the wheel. Below `lg` it
             carries the two buttons that turn it; from `lg` up those sit beside the wheel, and
             the wall carries a key per app (for a pointer: the index beside it is the same list,
             and the one a keyboard and a screen reader get). -->
        <div class="rx-wall">
          <div class="tui-label flex justify-between text-micro leading-snug">
            <span>Rotary file K-{{ apps.length }}</span>
            <span>Card <b
              class="text-accent"
              :data-accent="now.accent"
            >{{ pad(modelValue + 1) }}</b> / {{ pad(apps.length) }}</span>
          </div>
          <div class="flex gap-2 lg:hidden">
            <button
              type="button"
              class="tui-btn h-11 flex-1"
              @click="step(-1)"
            >
              ▲ Back
            </button>
            <button
              type="button"
              class="tui-btn tui-btn-accent h-11 flex-1"
              @click="step(1)"
            >
              ▼ Flip
            </button>
          </div>
          <div
            aria-hidden="true"
            class="hidden flex-wrap justify-center gap-1.5 lg:flex"
          >
            <button
              v-for="(app, k) in apps"
              :key="app.id"
              type="button"
              tabindex="-1"
              :title="suiteHost(app.id)"
              :data-accent="app.accent"
              class="flex size-10 cursor-pointer items-center justify-center border bg-bg text-micro text-muted transition-[border-color,background-color,opacity]"
              :class="[
                k === modelValue ? 'border-accent bg-accent-bg' : 'border-line-accent hover:border-line-field',
                app.status === 'planned' && 'border-dashed',
                dimmed(app) && 'opacity-35'
              ]"
              @click="goTo(k)"
            >
              <img
                v-if="app.status === 'live'"
                :src="suiteLogo(app)"
                alt=""
                width="28"
                height="28"
                draggable="false"
                class="size-7"
              >
              <span v-else>{{ app.id.slice(0, 2) }}</span>
            </button>
          </div>
        </div>
      </div>

      <p
        class="sr-only"
        aria-live="polite"
      >
        {{ announce }}
      </p>
    </section>

    <!-- The index: every app, whatever the wheel is open at. A row of keys under the wheel below
         `lg`, a list beside it from there up; one element either way. A live app's entry is a
         link to the app, so it works with no script, in a new tab and from the keyboard (focus
         brings the card up, Enter opens the app); a plain click brings the card up first, and
         opens the app once it is up. -->
    <nav
      aria-label="Index"
      class="flex flex-col gap-2.5 lg:col-start-1 lg:row-start-1 lg:mt-24"
    >
      <TuiHeader
        as="h2"
        label="Index"
        fill
      />
      <ul class="grid grid-cols-6 gap-1.5 lg:flex lg:flex-col lg:gap-0">
        <li
          v-for="(app, k) in apps"
          :key="app.id"
          :data-accent="app.accent"
        >
          <component
            :is="app.status === 'live' ? 'a' : 'button'"
            :href="app.status === 'live' ? suiteUrl(app.id) : undefined"
            :type="app.status === 'live' ? undefined : 'button'"
            :aria-current="k === modelValue ? 'true' : undefined"
            :aria-label="suiteHost(app.id)"
            draggable="false"
            class="flex h-11 w-full cursor-pointer items-center justify-center border text-left text-micro text-muted transition-[border-color,background-color,opacity] lg:h-8.5 lg:justify-start lg:gap-3 lg:border-0 lg:border-l-2 lg:px-2.5 lg:text-prose"
            :class="[
              k === modelValue ? 'border-accent bg-accent-bg lg:bg-nav-active' : 'border-line-accent lg:border-transparent lg:hover:bg-row-hover',
              app.status === 'planned' && 'border-dashed lg:border-solid',
              dimmed(app) && 'opacity-35'
            ]"
            @pointerdown="pressedAt = modelValue"
            @click="peek($event, k)"
            @focus="goTo(k)"
          >
            <template v-if="app.status === 'live'">
              <img
                :src="suiteLogo(app)"
                alt=""
                width="30"
                height="30"
                draggable="false"
                class="size-7.5 lg:hidden"
              >
            </template>
            <span
              v-else
              class="truncate px-0.5 lg:hidden"
            >{{ app.id }}</span>
            <span class="hidden text-label text-faint lg:inline">{{ pad(k + 1) }}</span>
            <span
              class="hidden flex-1 truncate lg:inline"
              :class="k === modelValue ? 'text-hi' : app.status === 'live' ? 'text-dim' : 'text-faint'"
            >{{ app.id }}</span>
            <span class="tui-label hidden lg:inline">{{ app.label }}</span>
            <span
              class="hidden size-1.5 border lg:inline-block"
              :class="app.status === 'live' ? 'border-accent bg-accent' : 'border-ghost'"
            />
          </component>
        </li>
      </ul>
    </nav>

    <!-- The open card, read out: only where there is room beside the wheel. -->
    <aside class="hidden flex-col gap-2.5 lg:col-start-3 lg:row-start-1 lg:mt-24 lg:flex">
      <TuiHeader
        as="h2"
        label="Card"
        fill
      />
      <div class="num-display text-giant leading-none">
        {{ pad(modelValue + 1) }}<span class="text-ghost">/{{ pad(apps.length) }}</span>
      </div>
      <dl class="mt-1.5 grid grid-cols-[5.25rem_minmax(0,1fr)] items-baseline gap-y-1.5 text-small text-body">
        <dt class="tui-label">
          Address
        </dt>
        <dd class="truncate text-hi">
          {{ suiteHost(now.id) }}
        </dd>
        <dt class="tui-label">
          Filed as
        </dt>
        <dd>{{ now.label }}</dd>
        <dt class="tui-label">
          Status
        </dt>
        <dd
          :data-accent="now.accent"
          :class="now.status === 'live' ? 'text-accent' : 'text-muted'"
        >
          {{ now.status }}
        </dd>
        <dt class="tui-label">
          Accent
        </dt>
        <dd class="flex items-center gap-2">
          <span
            aria-hidden="true"
            :data-accent="now.accent"
            class="size-2.5 bg-accent"
          />{{ now.accent }}
        </dd>
        <dt class="tui-label">
          Access
        </dt>
        <dd>{{ now.status === 'planned' ? 'not yet' : now.gated ? 'sign-in' : 'open' }}</dd>
      </dl>
      <TuiHeader
        as="h2"
        label="Wheel"
        fill
        class="mt-4.5"
      />
      <div class="flex gap-2">
        <button
          type="button"
          class="tui-btn h-10 flex-1"
          @click="step(-1)"
        >
          ▲ Back
        </button>
        <button
          type="button"
          class="tui-btn tui-btn-accent h-10 flex-1"
          @click="step(1)"
        >
          ▼ Flip
        </button>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
// The portal's apps as a rotary card file: one card per app on a wheel that turns, its housing,
// the index of every app and a read-out of the open card. The page (app/pages/index.vue) owns
// which card is open (`v-model`, an index into `apps`); this owns how the wheel gets there.
//
// The wheel turns by: a drag up or down on it (or on a knob), the arrow keys, the mouse wheel
// (while the page has nowhere to scroll), its knobs and buttons, a card's tab, and the index.
const props = defineProps<{
  apps: readonly SuiteApp[]
  /** The open card: an index into `apps`. */
  modelValue: number
  /** The ids the page's filter matches; the rest of the index is dimmed. Omit for no filter. */
  matches?: readonly string[]
}>()

const emit = defineEmits<{ 'update:modelValue': [index: number] }>()

const count = computed(() => props.apps.length)
const shape = computed(() => rolodexShape(count.value))
const now = computed(() => props.apps[props.modelValue]!)

// How wide the longest address is, in ems of the display face: its characters times the face's
// advance (Departure Mono is monospaced, 7 units of 11, rounded up). Every card's name is sized
// so that this many ems fit beside the logo: one size for the whole wheel.
const fit = computed(() => Math.max(...props.apps.map(a => suiteHost(a.id).length)) * 0.64)

const pad = (n: number) => String(n).padStart(2, '0')
const dimmed = (app: SuiteApp) => !!props.matches && !props.matches.includes(app.id)

// ── The turn ─────────────────────────────────────────────────────────────────
// `pos` is where the wheel is (shared/utils/rolodex.ts: in cards, unbounded); `target` where it
// is going. A spring takes the one to the other, a little under-damped so that the wheel
// overshoots and the next card starts to tip before it settles.
const pos = shallowRef(props.modelValue)
let target = props.modelValue
let speed = 0
let frame = 0
let last = 0
const STIFFNESS = 130
const DAMPING = 19

const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

function tick(time: number) {
  const dt = Math.min(0.032, (time - last) / 1000)
  last = time
  speed += (STIFFNESS * (target - pos.value) - DAMPING * speed) * dt
  const next = pos.value + speed * dt
  if (Math.abs(target - next) < 0.0005 && Math.abs(speed) < 0.005) {
    pos.value = target
    speed = 0
    frame = 0
    return
  }
  pos.value = next
  frame = requestAnimationFrame(tick)
}

/** Send the wheel to `to`, and tell the page which card that is. */
function aim(to: number) {
  target = to
  const open = rolodexMod(Math.round(to), count.value)
  if (open !== props.modelValue) emit('update:modelValue', open)
  if (still()) {
    pos.value = Math.round(to)
    speed = 0
  }
  else if (!frame) {
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
}

function step(by: number) {
  aim(Math.round(target) + by)
}

/** Bring card `index` up, the short way round. */
function goTo(index: number) {
  if (rolodexMod(Math.round(target), count.value) !== index) aim(rolodexNearest(count.value, target, index))
}

// The page changed the open card (its filter): follow.
watch(() => props.modelValue, goTo)

const announce = ref('')
watch(() => props.modelValue, (i) => {
  announce.value = `${suiteHost(props.apps[i]!.id)}, card ${i + 1} of ${count.value}`
})

// ── The cards ────────────────────────────────────────────────────────────────
interface Card {
  key: string
  app: SuiteApp
  /** The app's index. */
  card: number
  /** 0 is the app's own card; the rest are the blank leaves behind it. */
  leaf: number
  /** The app's own card, at rest at the front: the one that can be read and clicked. */
  open: boolean
  /** Negative: still in the pack. Positive: turned. */
  x: number
  style: Record<string, string>
}

const cards = computed(() => {
  const s = shape.value
  const per = s.leaves + 1
  // Past these a card is behind the pack or inside the housing, and is not drawn.
  const from = -s.lean - 7 * s.step
  const to = s.fall + 3 * s.step
  const out: Card[] = []
  props.apps.forEach((app, card) => {
    for (let leaf = 0; leaf < per; leaf++) {
      const { angle, x, t } = rolodexPose(count.value, pos.value, card, leaf, s)
      // How far the card's face is in shadow: deeper in the pack is darker, and a falling card's
      // face darkens as it turns away from the light.
      const shade = t > 0 ? 0.1 + 0.4 * t : Math.min(0.62, -x * per * 0.2)
      out.push({
        key: `${app.id}:${leaf}`,
        app,
        card,
        leaf,
        open: leaf === 0 && Math.abs(x) < 0.02,
        x,
        style: angle < from || angle > to
          ? { visibility: 'hidden' }
          : { 'transform': `rotateX(${(-angle).toFixed(2)}deg)`, '--rx-d': shade.toFixed(3) }
      })
    }
  })
  return out
})

// ── Pointer ──────────────────────────────────────────────────────────────────
// A drag up or down turns the wheel under the pointer; letting go throws it. Nothing is captured
// until the pointer has moved, so a plain click still reaches the card's link.
const stage = useTemplateRef('stage')
let press: { id: number, y: number, from: number, moved: boolean, at: number, lastY: number, speed: number } | null = null
let dragged = false

/** The drag, in pixels, that turns the wheel by one card. */
const span = () => (stage.value?.clientHeight ?? 500) * 0.42

function onDown(e: PointerEvent) {
  if (e.button) return
  press = { id: e.pointerId, y: e.clientY, from: pos.value, moved: false, at: e.timeStamp, lastY: e.clientY, speed: 0 }
}

function onMove(e: PointerEvent) {
  if (!press || e.pointerId !== press.id) return
  const dy = e.clientY - press.y
  if (!press.moved) {
    if (Math.abs(dy) < 6) return
    press.moved = true
    press.y = e.clientY
    press.from = pos.value
    stage.value?.setPointerCapture(e.pointerId)
    cancelAnimationFrame(frame)
    frame = 0
    return
  }
  const dt = (e.timeStamp - press.at) / 1000
  if (dt > 0) press.speed = 0.5 * press.speed + 0.5 * ((e.clientY - press.lastY) / span()) / dt
  press.at = e.timeStamp
  press.lastY = e.clientY
  speed = 0
  pos.value = target = press.from + dy / span()
  const open = rolodexMod(Math.round(target), count.value)
  if (open !== props.modelValue) emit('update:modelValue', open)
}

function onUp(e: PointerEvent) {
  if (!press || e.pointerId !== press.id) return
  const { moved, at } = press
  // A pointer that rested before it let go throws nothing.
  const thrown = e.timeStamp - at > 80 ? 0 : press.speed
  press = null
  if (!moved) return
  // The click that ends a drag is not a click on whatever is under it.
  dragged = true
  setTimeout(() => (dragged = false))
  speed = thrown
  aim(Math.round(pos.value + Math.max(-2.5, Math.min(2.5, thrown * 0.2))))
}

function onClickCapture(e: MouseEvent) {
  if (!dragged) return
  e.preventDefault()
  e.stopPropagation()
}

/** A click on a card that is not the open one turns the wheel one card its way. */
function onCard(c: Card) {
  if (c.x < -0.02) step(1)
  else if (c.x > 0.02) step(-1)
}

/**
 * A plain click on an index entry brings its card up instead of following the link; the link is
 * followed once the card is up, and always from the keyboard or with a modifier. "Up" is judged
 * as the press began: the press focuses the entry, which already turns the wheel to it, so by
 * the time of the click every entry's card is the open one.
 */
let pressedAt = -1
function peek(e: MouseEvent, index: number) {
  const wasUp = pressedAt === index
  pressedAt = -1
  if (wasUp || e.detail === 0 || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  goTo(index)
}

// ── Mouse wheel and keys ─────────────────────────────────────────────────────
let idle: ReturnType<typeof setTimeout> | undefined

/** Whether the page itself can scroll: if so, the mouse wheel is the page's. */
function pageScrolls() {
  const doc = document.documentElement
  return doc.scrollHeight > doc.clientHeight + 1
}

function onWheel(e: WheelEvent) {
  if (e.ctrlKey || pageScrolls() || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
  e.preventDefault()
  const px = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY
  // A mouse wheel clicks: one card a notch. A trackpad streams: the wheel follows the fingers,
  // and comes to rest on a card when they stop.
  if (e.deltaMode !== 0 || Math.abs(px) >= 60) {
    step(Math.sign(px))
    return
  }
  aim(target + px / 240)
  clearTimeout(idle)
  idle = setTimeout(() => aim(Math.round(target)), 140)
}

function onKey(e: KeyboardEvent) {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
  const el = e.target instanceof Element ? e.target : null
  // In a field the left and right arrows are the caret's; up and down still turn the wheel.
  const typing = !!el?.closest('input, textarea, select, [contenteditable]')
  const by = e.key === 'ArrowDown'
    ? 1
    : e.key === 'ArrowUp'
      ? -1
      : typing
        ? 0
        : e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (by) {
    e.preventDefault()
    step(by)
    return
  }
  // Enter with nothing focused opens the open card.
  if (e.key === 'Enter' && (!el || el === document.body) && now.value.status === 'live') {
    location.assign(suiteUrl(now.value.id))
  }
}

onMounted(() => {
  stage.value?.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  stage.value?.removeEventListener('wheel', onWheel)
  window.removeEventListener('keydown', onKey)
  cancelAnimationFrame(frame)
  clearTimeout(idle)
})
</script>

<style>
/* The wheel's own drawing. Everything is a theme token: the metal is the line colors, and light
   and shadow are the page's lightest and darkest inks (--color-glint, --color-pupil) mixed in,
   which fall the same way in both modes. Sizes are the wheel's own and follow the reader's text
   size (--type-scale), since a card has to hold its text. */
.rx {
  container-type: inline-size;
  min-width: 0;
}

.rx-stage {
  /* Room beside the cards for a knob and a cheek of the housing. */
  --rx-side: 2.5rem;
  --rx-w: min(calc(19.5rem * var(--type-scale)), 100cqi - 2 * var(--rx-side));
  /* Taller where the screen makes the card narrower than it wants to be: the text runs longer. */
  --rx-h: calc(16rem * var(--type-scale) + 0.6 * max(0px, 19.5rem * var(--type-scale) - var(--rx-w)));
  /* The hub's radius: from the axle to a card's foot. */
  --rx-r: 2.125rem;
  /* Above the cards, for their tabs. */
  --rx-top: 2rem;
  /* From the axle down to the housing's wall, and the wall. */
  --rx-below: 4.25rem;
  --rx-wall: 5.25rem;
  --rx-drum: 3.5rem;
  --rx-knob-w: 1.5rem;
  --rx-knob-h: 6.5rem;
  --rx-cheek: 0.5rem;
  --rx-tab: 4.875rem;
  /* The wheel is looked down on by this much. */
  --rx-tilt: 22deg;
  --rx-axis: calc(var(--rx-top) + var(--rx-h) + var(--rx-r));
  /* How dark a shadow is: the paper page wants far less of it. */
  --rx-dark: 1;
  --rx-metal: var(--color-line-accent);
  --rx-steel: var(--color-line-field);

  position: relative;
  width: calc(var(--rx-w) + 2 * var(--rx-side));
  height: calc(var(--rx-axis) + var(--rx-below) + var(--rx-wall));
  margin-inline: auto;
  overflow: hidden;
  perspective: 2200px;
  perspective-origin: 50% -5rem;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}

@container (min-width: 40rem) {
  .rx-stage {
    --rx-side: 5rem;
    --rx-w: min(calc(35rem * var(--type-scale)), 100cqi - 2 * var(--rx-side));
    --rx-h: calc(17rem * var(--type-scale));
    --rx-r: 2.75rem;
    --rx-top: 2.5rem;
    --rx-below: 6.875rem;
    --rx-wall: 5.75rem;
    --rx-drum: 4.75rem;
    --rx-knob-w: 2.875rem;
    --rx-knob-h: 8.25rem;
    --rx-cheek: 0.625rem;
    --rx-tab: 6.75rem;
  }
}

[data-mode="paper"] .rx-stage {
  --rx-dark: 0.36;
  --rx-steel: var(--color-ghost);
}

/* A drag on the wheel turns it, so the browser must not scroll with it. The wall below is left
   alone: a finger there still scrolls the page. */
.rx-pad,
.rx-world,
.rx-cheek {
  touch-action: none;
}

/* The wheel's empty space, flat behind it: a drag may start anywhere above the wall. */
.rx-pad {
  position: absolute;
  inset: 0 0 var(--rx-wall);
}

/* The world and the card list are only places to stand things in, and must not be pressed
   themselves: they are sheets as large as the stage in the very plane the open card stands in,
   and a browser that finds two things at one depth gives the press to the sheet, not to the
   card's link. So neither takes a pointer; what stands in them (a card's face and tab, a knob)
   does, and the rest falls through to the pad. */
.rx-world {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transform-origin: 50% var(--rx-axis);
  transform: rotateX(calc(-1 * var(--rx-tilt)));
  pointer-events: none;
}

.rx-cards {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
}

/* A card stands on the hub: it turns about the axle, a hub's radius below its foot. */
.rx-card {
  position: absolute;
  left: var(--rx-side);
  top: var(--rx-top);
  width: var(--rx-w);
  height: var(--rx-h);
  transform-style: preserve-3d;
  transform-origin: 50% calc(100% + var(--rx-r));
  pointer-events: none;
}

.rx-face {
  position: absolute;
  inset: 0;
  overflow: hidden;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  background-color: var(--color-raised);
  border: 1px solid var(--color-line-accent);
  color: var(--color-body);
  pointer-events: auto;
  transition: box-shadow 0.4s;
}

.rx-face.rx-planned,
.rx-tab.rx-planned {
  border-style: dashed;
  border-color: var(--color-ghost);
}

.rx-open > .rx-face {
  box-shadow:
    0 0 2.75rem color-mix(in srgb, var(--color-accent) 14%, transparent),
    0 0.375rem 1.375rem color-mix(in srgb, var(--color-pupil) calc(40% * var(--rx-dark)), transparent);
}

.rx-back {
  transform: rotateX(180deg);
  --rx-d: 0.1;
}

.rx-ruled {
  background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 1.5625rem, var(--color-line-accent) 1.5625rem, var(--color-line-accent) 1.625rem);
}

/* The two slots a card is hung on the hub's rails by. */
.rx-notch {
  position: absolute;
  bottom: -1px;
  width: 1.25rem;
  height: 0.625rem;
  background: var(--color-bg);
  border: 1px solid var(--color-line-accent);
  pointer-events: none;
}

.rx-notch-l {
  left: 22%;
}

.rx-notch-r {
  right: 22%;
}

.rx-shade {
  position: absolute;
  inset: 0;
  background: var(--color-pupil);
  opacity: calc(var(--rx-d, 0) * var(--rx-dark));
  pointer-events: none;
}

/* Four columns of tabs across the card's top edge. */
.rx-tab {
  position: absolute;
  bottom: calc(100% - 1px);
  left: calc(1rem + var(--rx-col) * (100% - 2rem - var(--rx-tab)) / 3);
  width: var(--rx-tab);
  height: 1.625rem;
  overflow: hidden;
  background: var(--color-accent-bg);
  border: 1px solid var(--color-line-accent);
  border-bottom: 0;
  color: var(--color-accent);
  font-size: calc(10.5px * var(--type-scale));
  font-weight: 500;
  letter-spacing: 0.14em;
  line-height: 1.5rem;
  text-align: center;
  text-transform: uppercase;
  white-space: nowrap;
  cursor: pointer;
  pointer-events: auto;
}

.rx-tab.rx-planned {
  background: var(--color-raised);
  color: var(--color-muted);
}

/* The hub. A cylinder looks the same from any height, so each part is a flat strip turned back
   to face the reader, shaded down its height. */
.rx-axle,
.rx-drum,
.rx-knob {
  position: absolute;
  transform: rotateX(var(--rx-tilt));
}

.rx-axle {
  left: calc(var(--rx-side) - var(--rx-cheek) - 0.75rem);
  right: calc(var(--rx-side) - var(--rx-cheek) - 0.75rem);
  top: calc(var(--rx-axis) - 0.3125rem);
  height: 0.625rem;
  background: linear-gradient(to bottom, color-mix(in srgb, var(--rx-steel), var(--color-glint) 18%), var(--rx-metal) 45%, color-mix(in srgb, var(--rx-metal), var(--color-pupil) 55%));
}

.rx-drum {
  left: calc(var(--rx-side) + 0.75rem);
  right: calc(var(--rx-side) + 0.75rem);
  top: calc(var(--rx-axis) - var(--rx-drum) / 2);
  height: var(--rx-drum);
  background: linear-gradient(to bottom, color-mix(in srgb, var(--rx-metal), var(--color-pupil) 45%), color-mix(in srgb, var(--rx-metal), var(--color-glint) 8%) 22%, color-mix(in srgb, var(--rx-metal), var(--color-pupil) 40%) 55%, color-mix(in srgb, var(--rx-metal), var(--color-pupil) 78%));
  border-top: 1px solid var(--rx-metal);
  border-bottom: 1px solid color-mix(in srgb, var(--rx-metal), var(--color-pupil) 50%);
}

.rx-rail {
  position: absolute;
  top: -3px;
  bottom: -3px;
  width: 1.625rem;
  background: linear-gradient(to bottom, var(--rx-metal), color-mix(in srgb, var(--rx-steel), var(--color-glint) 22%) 24%, var(--rx-metal) 55%, color-mix(in srgb, var(--rx-metal), var(--color-pupil) 60%));
  border: 1px solid var(--rx-steel);
}

.rx-rail-l {
  left: calc(22% - 0.5rem);
}

.rx-rail-r {
  right: calc(22% - 0.5rem);
}

/* A knob: its ridges run round with the wheel (--rx-pos), under a shadow that rounds it. */
.rx-knob {
  top: calc(var(--rx-axis) - var(--rx-knob-h) / 2);
  width: var(--rx-knob-w);
  height: var(--rx-knob-h);
  background-color: var(--color-raised);
  background-image:
    linear-gradient(to bottom, color-mix(in srgb, var(--color-pupil) calc(85% * var(--rx-dark)), transparent), transparent 28%, transparent 58%, color-mix(in srgb, var(--color-pupil) calc(90% * var(--rx-dark)), transparent)),
    repeating-linear-gradient(to bottom, var(--rx-steel) 0, var(--rx-steel) 2px, transparent 2px, transparent 6px);
  background-position: 0 0, 0 calc(var(--rx-pos) * 42px);
  border: 1px solid var(--rx-steel);
  cursor: pointer;
  pointer-events: auto;
}

.rx-knob-l {
  left: calc(var(--rx-side) - var(--rx-cheek) - 0.5rem - var(--rx-knob-w));
}

.rx-knob-r {
  right: calc(var(--rx-side) - var(--rx-cheek) - 0.5rem - var(--rx-knob-w));
}

.rx-knob:focus-visible {
  outline: 1px solid var(--color-accent);
  outline-offset: 2px;
}

/* The housing: two cheeks that carry the axle, and the front wall. */
.rx-cheek {
  position: absolute;
  top: calc(var(--rx-axis) - 3.75rem);
  bottom: 0;
  width: var(--rx-cheek);
  background: linear-gradient(to right, var(--rx-metal), var(--color-raised));
  border: 1px solid var(--rx-metal);
}

/* A card that hangs toward the reader is drawn wider than the housing it hangs into: outside the
   cheeks, below the knobs, the page covers it. */
.rx-stage::before,
.rx-stage::after {
  content: '';
  position: absolute;
  z-index: 1;
  top: calc(var(--rx-axis) + var(--rx-knob-h) / 2 + 2px);
  bottom: 0;
  width: calc(var(--rx-side) - var(--rx-cheek) - 0.5rem);
  background: var(--color-bg);
}

.rx-stage::before {
  left: 0;
}

.rx-stage::after {
  right: 0;
}

.rx-cheek-l {
  left: calc(var(--rx-side) - var(--rx-cheek) - 0.5rem);
}

.rx-cheek-r {
  right: calc(var(--rx-side) - var(--rx-cheek) - 0.5rem);
  background: linear-gradient(to left, var(--rx-metal), var(--color-raised));
}

.rx-wall {
  position: absolute;
  left: calc(var(--rx-side) - var(--rx-cheek) - 0.5rem);
  right: calc(var(--rx-side) - var(--rx-cheek) - 0.5rem);
  bottom: 0;
  min-height: var(--rx-wall);
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0.5rem 0.75rem 0.625rem;
  background: linear-gradient(to bottom, var(--color-raised), var(--color-inset));
  border: 1px solid var(--rx-metal);
  border-top: 2px solid var(--rx-steel);
}
</style>
