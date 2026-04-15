import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.svg',
        'icons.svg'
      ],
      manifest: {
        name: 'Aura Offline Assistant',
        short_name: 'Aura AI',
        description:
          'An AI-powered mobile application that delivers intelligent assistance without relying on internet connectivity',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,wasm}'],
        maximumFileSizeToCacheInBytes: 100 * 1024 * 1024
      }
    })
  ],

  optimizeDeps: {
    exclude: ['@huggingface/transformers']
  },

  build: {
    chunkSizeWarningLimit: 1000
  },

  server: {
    fs: {
      strict: false
    }
  }
})
