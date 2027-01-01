<template>
  <div class="min-h-dvh flex flex-col">
    <!-- The suite's top bar (base layer), without the dots that lead back here. The wordmark is
         this page's heading; the filter is the bar's field: under the wordmark on a phone, beside
         it from `md` up. -->
    <SuiteHeader :switcher="false">
      <template #brand>
        <h1>
          <a href="/">
            <SuiteWordmark class="text-figure leading-none" />
          </a>
        </h1>
      </template>
      <UInput
        ref="filter"
        v-model="query"
        size="lg"
        class="w-full"
        :ui="{ base: 'h-10' }"
        placeholder="jump to an app…"
        aria-label="Jump to an app"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        enterkeyhint="go"
        @keydown.enter="openFirst"
        @keydown.esc="reset"
      >
        <template #leading>
          <span
            aria-hidden="true"
            class="text-accent"
          >❯</span>
        </template>
        <template #trailing>
          <UKbd
            value="/"
            class="hidden sm:inline-flex"
          />
        </template>
      </UInput>
    </SuiteHeader>

    <!-- UContainer gives every band of the page the header's side margins. -->
    <div class="tui-label bg-status border-b border-line">
      <UContainer class="flex flex-wrap gap-x-6 gap-y-0.5 py-2.5">
        <!-- The reader's date, so client-only: the server's is UTC's. -->
        <ClientOnly>
          <time>{{ today() }}</time>
          <template #fallback>
            <span aria-hidden="true">··· ····-··-··</span>
          </template>
        </ClientOnly>
        <span>Live <b class="text-accent">{{ counts.live }}</b></span>
        <span>Planned <b class="text-hi">{{ counts.planned }}</b></span>
      </UContainer>
    </div>

    <UContainer
      as="main"
      class="flex-1 flex flex-col gap-6 py-4 sm:py-5.5"
    >
      <section
        v-if="live.length"
        class="flex flex-col gap-2.5"
      >
        <TuiHeader
          as="h2"
          label="Live"
          fill
        />
        <ul
          class="grid grid-cols-[repeat(auto-fit,minmax(min(26rem,100%),1fr))] gap-2.5"
          :style="{ '--fit': FIT }"
        >
          <!-- Each card wears its app's accent: data-accent re-points every color token for the
               subtree (themes.css), so nothing below names a color of its own. `text-body` is
               restated because an inherited color was already resolved against the page's. -->
          <li
            v-for="app in live"
            :key="app.id"
            :data-accent="app.accent"
            class="@container group relative bg-raised border border-line text-body transition-colors hover:border-line-accent"
          >
            <div class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 p-4 @lg:items-start @lg:gap-x-4.5 @lg:px-5 @lg:py-4.5">
              <AppLogo
                :app="app"
                class="size-12 @lg:size-16 @lg:row-span-3"
              />
              <div class="min-w-0 flex flex-col gap-1 @lg:gap-2">
                <div class="tui-label flex items-center gap-2">
                  <span class="flex-1">{{ app.label }}</span>
                  <span class="text-accent normal-case tracking-[0.04em]">live</span>
                </div>
                <!-- The one link of the card; its ::after covers the whole card, so a tap
                     anywhere opens the app. A plain <a>: it is another origin. `data-prefetch`
                     marks it for the speculation rules below. -->
                <a
                  :href="suiteUrl(app.id)"
                  :data-prefetch="app.gated ? undefined : ''"
                  class="after:absolute after:inset-0"
                >
                  <!-- Sized by the card's own width so that the longest address in the registry
                       fits on one line, down to a 320px phone: the card's width (100cqi) less
                       what stands beside the name (padding, logo, gap: 5.75rem, and 7.625rem on
                       a wide card, plus a hair), shared out among that address's characters
                       (`--fit`, below). Never larger than the size the design gives the name:
                       `figure` on a narrow card, `big` on a wide one. -->
                  <SuiteWordmark
                    :name="app.id"
                    class="leading-tight text-[length:clamp(0.6875rem,calc((100cqi_-_5.875rem)/var(--fit)),calc(22px*var(--type-scale-display)))] @lg:text-[length:clamp(0.6875rem,calc((100cqi_-_7.75rem)/var(--fit)),calc(32px*var(--type-scale-display)))]"
                  />
                </a>
              </div>
              <p class="col-span-2 @lg:col-span-1 @lg:col-start-2">
                {{ app.description }}
              </p>
              <!-- A full-width button on a narrow card, a text link on a wide one. Not a second
                   link: the name above is, and this is its visible affordance. -->
              <span
                aria-hidden="true"
                class="col-span-2 flex items-center justify-center min-h-11 bg-accent text-bg text-label font-medium tracking-widest uppercase transition-colors group-hover:bg-accent-hover @lg:col-span-1 @lg:col-start-2 @lg:block @lg:min-h-0 @lg:bg-transparent @lg:text-accent @lg:text-prose @lg:font-normal @lg:tracking-normal @lg:normal-case @lg:group-hover:bg-transparent @lg:group-hover:text-accent-hover"
              >open →</span>
            </div>
          </li>
        </ul>
      </section>

      <section
        v-if="planned.length"
        class="flex flex-col gap-2.5"
      >
        <TuiHeader
          as="h2"
          label="Planned"
          fill
        />
        <ul class="grid grid-cols-2 gap-1.5 sm:grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] sm:gap-2">
          <li
            v-for="app in planned"
            :key="app.id"
            class="min-w-0 flex items-baseline justify-between gap-2 px-3.5 py-3 border border-dashed border-line-accent"
          >
            <span class="truncate text-dim">{{ app.id }}<span class="hidden text-faint sm:inline">.{{ SUITE_DOMAIN }}</span></span>
            <span class="tui-label hidden sm:inline">Planned</span>
          </li>
        </ul>
      </section>

      <p
        v-if="!live.length && !planned.length"
        role="status"
        class="text-dim"
      >
        No app matches “{{ query.trim() }}”.
        <button
          type="button"
          class="tap text-accent cursor-pointer hover:text-accent-hover"
          @click="reset"
        >
          clear
        </button>
      </p>
    </UContainer>

    <SuiteFooter>
      <div class="flex flex-wrap gap-x-6 gap-y-1">
        <span>{{ SUITE_DOMAIN }}</span>
        <span>no ads · no tracking</span>
        <span class="flex gap-x-5 sm:ml-auto">
          <a
            v-for="link in LINKS"
            :key="link.href"
            :href="link.href"
            rel="me noopener"
            class="tap text-muted hover:text-accent transition-colors"
          >{{ link.label }}</a>
        </span>
      </div>
    </SuiteFooter>
  </div>
</template>

<script setup lang="ts">
// The portal's one page: every app in the registry (shared/utils/suiteApps.ts), the live ones as
// cards and the planned ones as a grid of names. Adding an app there adds it here.
// suiteUrl, SUITE_DOMAIN and the components that are not in this repo (SuiteHeader, SuiteFooter,
// SuiteWordmark, TuiHeader) are auto-imported from the base layer.

const LINKS = [
  { label: 'github', href: 'https://github.com/jimklonowski' },
  { label: 'linkedin', href: 'https://jimmyk.io' }
]

// An app's page is fetched when the pointer rests on its card, or a press on it begins, so the
// click that follows opens it without waiting: every app is a Worker of its own, and a move
// between them is a whole new page. These are speculation rules, which Chrome and Edge act on and
// other browsers ignore. `moderate` is that rest of about a fifth of a second; nothing is fetched
// for a card that was only passed over.
//
// `prefetch`, never `prerender`: only the page's own HTML is fetched, and nothing it loads. A
// prerender would run the page, and for the two editors that is the whole editor downloaded
// because of a hover. The request carries the visitor's cookies, as the click would, so the page
// comes back in their theme. Gated apps are left out (the card's link has no `data-prefetch`): a
// hover is not a reason to ask for a page behind a sign-in.
useHead({
  script: [{
    key: 'suite-prefetch',
    type: 'speculationrules',
    innerHTML: JSON.stringify({ prefetch: [{ where: { selector_matches: 'a[data-prefetch]' }, eagerness: 'moderate' }] })
  }]
})

const counts = {
  live: SUITE_APPS.filter(a => a.status === 'live').length,
  planned: SUITE_APPS.filter(a => a.status === 'planned').length
}

// How wide the longest live address is, in ems of the display face: its characters times the
// face's advance (Departure Mono is monospaced, 7 units of 11, rounded up). A card's name is sized
// so that this many ems fit beside the logo. Of the whole registry, not of what the filter shows:
// the names must not change size while someone types.
const FIT = Math.max(...SUITE_APPS.filter(a => a.status === 'live').map(a => suiteHost(a.id).length)) * 0.64

// The filter: a substring of the host or the label, case ignored.
const query = ref('')
const matches = computed(() => {
  const q = query.value.trim().toLowerCase()
  return q ? SUITE_APPS.filter(a => suiteHost(a.id).includes(q) || a.label.toLowerCase().includes(q)) : SUITE_APPS
})
const live = computed(() => matches.value.filter(a => a.status === 'live'))
const planned = computed(() => matches.value.filter(a => a.status === 'planned'))

const filter = useTemplateRef('filter')

// `/` from anywhere on the page puts the caret in the filter (not while typing in a field:
// defineShortcuts leaves those alone).
defineShortcuts({
  '/': () => filter.value?.inputRef?.focus()
})

/** Enter opens the first live match, so `we⏎` is the weather app. */
function openFirst() {
  const first = live.value[0]
  if (first && query.value.trim()) navigateTo(suiteUrl(first.id), { external: true })
}

function reset() {
  query.value = ''
}

/** `Tue 2026-12-15`, in the reader's time zone. */
function today() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.toLocaleDateString('en-US', { weekday: 'short' })} ${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
</script>
