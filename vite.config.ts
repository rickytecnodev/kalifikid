/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig({
  base: './',
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['img/logo.svg', 'img/pwa-192.png', 'img/pwa-512.png', 'img/apple-touch-icon.png'],
      manifest: {
        name: 'CalifiKid',
        short_name: 'CalifiKid',
        description: 'Generador de calificaciones descriptivas para preescolar',
        theme_color: '#0f766e',
        background_color: '#ffffff',
        display: 'standalone',
        lang: 'es',
        start_url: './',
        scope: './',
        icons: [
          { src: 'img/pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'img/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'img/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,csv}'],
      },
    }),
  ],
  server: {
    port: 5173,
    host: true,
    open: true,
  },
  build: {
    sourcemap: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'node',
  },
})
