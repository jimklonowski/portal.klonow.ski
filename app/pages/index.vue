<template>
  <div class="min-h-dvh flex flex-col overflow-x-clip">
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
        <!-- How the wheel turns, where there is a keyboard to turn it with. -->
        <span
          aria-hidden="true"
          class="ml-auto hidden gap-x-6 lg:flex"
        >
          <span>↑ ↓ flip</span>
          <span>⏎ open</span>
          <span>drag to spin</span>
        </span>
      </UContainer>
    </div>

    <UContainer
      as="main"
      class="flex-1 flex flex-col justify-center gap-4 py-4 sm:py-5.5"
    >
      <p
        v-if="query.trim() && !matches.length"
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

      <!-- Every app in the registry is a card on the wheel, the planned ones too; the filter
           turns it to the first match and dims the rest of the index. -->
      <AppRolodex
        v-model="open"
        :apps="SUITE_APPS"
        :matches="query.trim() ? matches.map(a => a.id) : undefined"
      />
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
// The portal's one page: every app in the registry (shared/utils/suiteApps.ts) as a card on a
// rotary card file (AppRolodex). Adding an app there adds it here.
// suiteUrl, SUITE_DOMAIN and the components that are not in this repo (SuiteHeader, SuiteFooter,
// SuiteWordmark, TuiHeader) are auto-imported from the base layer.

const LINKS = [
  { label: 'github', href: 'https://github.com/jimklonowski' },
  { label: 'linkedin', href: 'https://jimmyk.io' }
]

// An app's page is fetched when the pointer rests on its card (the open one: the only card whose
// link can be reached), or a press on it begins, so the click that follows opens it without
// waiting: every app is a Worker of its own, and a move between them is a whole new page. These
// are speculation rules, which Chrome and Edge act on and other browsers ignore. `moderate` is
// that rest of about a fifth of a second; nothing is fetched for a card that was only passed over.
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

// The card the wheel is open at: an index into the registry.
const open = ref(0)

// The filter: a substring of the host or the label, case ignored. It does not take cards off the
// wheel; it turns the wheel to the first match, a live one if there is one.
const query = ref('')
const matches = computed(() => {
  const q = query.value.trim().toLowerCase()
  return q ? SUITE_APPS.filter(a => suiteHost(a.id).includes(q) || a.label.toLowerCase().includes(q)) : SUITE_APPS
})
const first = computed(() => matches.value.find(a => a.status === 'live') ?? matches.value[0])
watch(query, () => {
  if (query.value.trim() && first.value) open.value = SUITE_APPS.indexOf(first.value)
})

const filter = useTemplateRef('filter')

// `/` from anywhere on the page puts the caret in the filter (not while typing in a field:
// defineShortcuts leaves those alone).
defineShortcuts({
  '/': () => filter.value?.inputRef?.focus()
})

/** Enter opens the first live match, so `we⏎` is the weather app. */
function openFirst() {
  if (query.value.trim() && first.value?.status === 'live') navigateTo(suiteUrl(first.value.id), { external: true })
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
