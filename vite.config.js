import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Static site: the Dockerfile serves Vite's default `dist/` output with nginx.
export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
  },
})
