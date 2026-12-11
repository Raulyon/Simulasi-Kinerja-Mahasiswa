import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Use relative base so the build works on GitHub Pages (project sites) without
  // needing to hardcode the repository name.
  base: '/Simulasi-Kinerja-Mahasiswa/',
  plugins: [tailwindcss()],
  server: {
    open: true,
  },
})
