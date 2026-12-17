import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative base: assets load correctly on a custom domain (root) AND on
  // GitHub Pages project URLs (username.github.io/repo-name/).
  base: './',
  plugins: [tailwindcss()],
  server: {
    open: true,
  },
})
