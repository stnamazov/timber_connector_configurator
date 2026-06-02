// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  modules: ['@nuxtjs/tailwindcss', '@tresjs/nuxt'],
  vite: {
    optimizeDeps: {
      include: [
        '@tresjs/cientos',
        '@tresjs/core',
        'three',
      ]
    }
  }
})