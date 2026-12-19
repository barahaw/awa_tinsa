import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      manifest: {
        name: 'اوعى تنسى',
        short_name: 'اوعى',
        description: 'دفتر حسابات يومي للتاجر الصغير في فلسطين',
        lang: 'ar',
        dir: 'rtl',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        theme_color: '#4a148c',
        background_color: '#1a001f',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          },
          {
            src: '/icons/apple-touch-icon.png',
            sizes: '180x180',
            type: 'image/png'
          }
        ]
      },
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'manifest.webmanifest']
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@/app': path.resolve(__dirname, 'src/app'),
      '@/engine': path.resolve(__dirname, 'src/engine'),
      '@/ports': path.resolve(__dirname, 'src/ports'),
      '@/adapters': path.resolve(__dirname, 'src/adapters'),
      '@/features': path.resolve(__dirname, 'src/features'),
      '@/ui': path.resolve(__dirname, 'src/ui'),
      '@/lib': path.resolve(__dirname, 'src/lib'),
      '@/modes': path.resolve(__dirname, 'src/modes')
    }
  },
  server: {
    host: true
  }
})