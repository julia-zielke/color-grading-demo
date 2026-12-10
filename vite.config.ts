import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' damit der Build auch auf GitHub Pages in einem Unterordner läuft
export default defineConfig({
  plugins: [react()],
  base: './',
})
