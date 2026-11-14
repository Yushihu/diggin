// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  sourcemap: {
    client: process.env.NODE_ENV === 'development',
  },
  modules: ['@element-plus/nuxt'],
  routeRules: {
    // Redirect the root path to /chat
    '/': { redirect: '/chat' },
  },
})
