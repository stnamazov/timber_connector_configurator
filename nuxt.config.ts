// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  modules: ['@nuxtjs/tailwindcss', '@tresjs/nuxt'],
  app: {
    head: {
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      ],
      title: 'Подбор комплекта коннекторов',
      meta: [
        { name: 'description', content: 'Подбор комплекта коннекторов' },
      ],
    }
  },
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