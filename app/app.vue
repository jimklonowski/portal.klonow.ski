<template>
  <!-- SuiteApp (base layer) is Nuxt UI's <UApp> plus the theme on <html>. -->
  <SuiteApp>
    <NuxtPage />
  </SuiteApp>
</template>

<script setup lang="ts">
// The title, the description and the card a messaging app shows for a link to the site: the
// layer's tags, and the picture scripts/make-og.mjs draws (`pnpm og`).
useSuiteCard({
  title: SUITE_DOMAIN,
  description: 'Jim Klonowski\'s apps: health, weather, markets, and whatever comes next.',
  image: '/og/home.png',
  alt: 'klonow.ski: a rotary card file with a tab for each app, open at a card that shows a shell prompt.'
})
useSeoMeta({ ogUrl: SUITE_URL })
</script>
