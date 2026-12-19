import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { copyFile } from 'node:fs/promises'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

/**
 * O GitHub Pages não conhece as rotas do SPA e devolve 404 em recarregamentos.
 * Copiar o `index.html` para `404.html` faz o roteador assumir a navegação.
 */
function spaFallback(outDir: string): Plugin {
  return {
    name: 'spa-fallback-404',
    apply: 'build',
    async closeBundle() {
      const output = path.resolve(import.meta.dirname, outDir)
      await copyFile(
        path.join(output, 'index.html'),
        path.join(output, '404.html'),
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  // `base` e `outDir` variam por host (ex.: GitHub Pages usa `/cali-erp/`).
  const base = env.VITE_BASE || '/'
  const outDir = env.VITE_OUT_DIR || 'dist'

  // O GitHub Pages não conhece as rotas do SPA e devolve 404 em recarregamentos.
  // Geramos um `404.html` sempre que o base não é a raiz (caso do Pages, que
  // usa `/cali-erp/`), fazendo o roteador assumir a navegação.
  const generateSpa404 =
    env.VITE_SPA_FALLBACK_404 === 'true' ||
    (env.VITE_SPA_FALLBACK_404 !== 'false' && base !== '/')

  /** Resolve um caminho relativo ao app respeitando o `base` configurado. */
  const withBase = (pathname: string) => {
    const normalizedBase = base.endsWith('/') ? base : `${base}/`
    return `${normalizedBase}${pathname.replace(/^\//, '')}`
  }

  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.png'],
        manifest: {
          id: withBase('/'),
          name: 'CALI-ERP',
          short_name: 'CALI ERP',
          description:
            'Sistema integrado de gestão comercial, financeira e administrativa da CALIMAN',
          lang: 'pt-BR',
          dir: 'ltr',
          start_url: withBase('/'),
          scope: withBase('/'),
          display: 'standalone',
          orientation: 'portrait-primary',
          background_color: '#ffffff',
          theme_color: '#ffffff',
          categories: ['business', 'productivity'],
          icons: [
            {
              src: withBase('icon.png'),
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any'
            }
          ],
          shortcuts: [
            {
              name: 'Produtos',
              short_name: 'Produtos',
              url: withBase('produtos'),
              icons: [{ src: withBase('icon.png'), sizes: '512x512', type: 'image/png' }]
            },
            {
              name: 'Estoque',
              short_name: 'Estoque',
              url: withBase('estoque'),
              icons: [{ src: withBase('icon.png'), sizes: '512x512', type: 'image/png' }]
            },
            {
              name: 'Compras',
              short_name: 'Compras',
              url: withBase('compras'),
              icons: [{ src: withBase('icon.png'), sizes: '512x512', type: 'image/png' }]
            },
            {
              name: 'Preços',
              short_name: 'Preços',
              url: withBase('precos'),
              icons: [{ src: withBase('icon.png'), sizes: '512x512', type: 'image/png' }]
            }
          ]
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          navigateFallback: withBase('index.html'),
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
      ...(generateSpa404 ? [spaFallback(outDir)] : []),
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
      outDir
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
  }
})
