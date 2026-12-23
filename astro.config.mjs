import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'
import offlineLesson from './scripts/offline-lesson.mjs'

export default defineConfig({
  base: '/115-digital-illustration',
  integrations: [offlineLesson()],
  vite: {
    plugins: [tailwindcss()],
  },
})
