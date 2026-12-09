import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.png', 'BrowserPrint-3.1.250.min.js'],
      manifest: {
        id: '/',
        name: 'Scanner JIS',
        short_name: 'SCAN JIS',
        description:
          'Pokayoke do sequnciamento',
        lang: 'pt-BR',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait-primary',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        categories: ['business', 'productivity'],
        icons: [
          {
            src: '/icon.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          }
        ],
        shortcuts: [
          {
            name: 'Scanner JIS',
            short_name: 'JIS',
            url: '/',
            icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png' }]
          },
          {
            name: 'Liberação de Produção',
            short_name: 'Produção',
            url: '/start-production',
            icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png' }]
          },
          {
            name: 'Módulo de Moldagem',
            short_name: 'Moldagem',
            url: '/molding-module',
            icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png' }]
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        runtimeCaching: [
          {
            urlPattern: /\/api\//,
            handler: 'NetworkOnly',
            method: 'GET'
          }
        ]
      },
      devOptions: {
        enabled: true
      }
    }),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  server: {
    proxy: {
      '/api': {
        target: `https://192.168.137.1:${process.env.HTTPS_PORT ?? process.env.PORT ?? 3000}`,
        secure: false,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: ".vite"
  },
  resolve: {
    alias: [
      {
        find: '@',
        replacement: path.resolve(import.meta.dirname, './src/view'),
      },
      {
        find: '@',
        replacement: path.resolve(import.meta.dirname, './src'),
      },
    ],
  },
})
