<template>
  <!-- Decorative beside the app's name, which every caller prints next to it. The logo keeps its
       own colors in both modes: it is the app's icon, not part of the page's palette. -->
  <img
    :src="suiteLogo(app)"
    alt=""
    :width="size"
    :height="size"
    class="shrink-0 border border-line-accent"
  >
</template>

<script setup lang="ts">
// An app's logo, from public/logos/<id>.svg (shared/utils/suiteApps.ts).
withDefaults(defineProps<{
  app: Pick<SuiteApp, 'id'>
  /** Edge length in px. A `size-*` class on the component overrides it (and can be responsive). */
  size?: number
}>(), {
  size: 64
})
</script>
