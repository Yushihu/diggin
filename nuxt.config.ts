// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@element-plus/nuxt'],
  routeRules: {
    // Redirect the root path to /chat
    '/': { redirect: '/chat' },
  },
})
