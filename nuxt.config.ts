// klonow.ski, the suite's front page. Everything shared (modules, theme, fonts, icons, the
// Cloudflare preset, lint style) comes from the base layer, the @klonowski/base package
// (github.com/jimklonowski/base.klonow.ski); this file holds only what is the portal's own.
export default defineNuxtConfig({
  extends: ['@klonowski/base'],

  devtools: { enabled: true },

  app: {
    head: {
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]
    }
  },

  // Tailwind, Nuxt UI, then the layer's theme (see the file).
  css: ['~/assets/css/main.css'],

  // Kept equal to wrangler.jsonc compatibility_date.
  compatibilityDate: '2026-10-01',

  devServer: {
    ...(process.env.DEV_HOST ? { host: process.env.DEV_HOST } : {}),
    port: 3000,
    ...(process.env.DEV_TLS_CERT && process.env.DEV_TLS_KEY
      ? { https: { cert: process.env.DEV_TLS_CERT, key: process.env.DEV_TLS_KEY } }
      : {})
  },

  vite: {
    server: {
      // Vite rejects requests for hostnames it does not know; let the custom dev host through.
      allowedHosts: process.env.DEV_HOST ? [process.env.DEV_HOST] : []
    }
  },
})
