<template>
  <!-- SuiteApp (base layer) is Nuxt UI's <UApp> plus the theme on <html>. -->
  <SuiteApp>
    <NuxtPage />
  </SuiteApp>
</template>

<script setup lang="ts">
const title = 'klonow.ski'
const description = 'Jim Klonowski\'s apps: health, weather, markets, and whatever comes next.'

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: 'website',
  ogUrl: 'https://klonow.ski',
  twitterCard: 'summary'
})
</script>
