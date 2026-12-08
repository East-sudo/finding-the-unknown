import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const base = process.env.VITE_BASE ?? '/'

export default defineConfig(({ mode }) => ({
  base,
  plugins: [
    react(),
    tailwindcss(),
    mode === 'test'
      ? null
      : VitePWA({
          registerType: 'prompt',
          includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'icons/*.png'],
          manifest: {
            name: 'Finding the Unknown',
            short_name: 'Unknowns',
            description: 'The Mathematics of Sums, Products and Deduction',
            lang: 'en-GB',
            dir: 'ltr',
            display: 'standalone',
            orientation: 'any',
            theme_color: '#1e3a5f',
            background_color: '#f4f1ea',
            categories: ['education'],
            icons: [
              { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
              { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
              {
                src: 'icons/icon-maskable-512.png',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'maskable',
              },
            ],
          },
          workbox: {
            globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2,webmanifest}'],
            navigateFallback: 'index.html',
            clientsClaim: true,
            skipWaiting: false,
            cleanupOutdatedCaches: true,
            maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
          },
        }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('katex')) return 'katex'
          if (id.includes('node_modules')) return 'vendor'
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
}))
