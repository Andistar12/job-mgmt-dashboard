import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./setup-tests.ts'],
    coverage: {
      reporter: ['text', 'json', 'html'],
    },
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/tests/**'
    ]
  },
  build: {
    // Skip type checking for test files during build
    rollupOptions: {
      // Exclude test files from build
      // This is handled by vite's include/exclude
    },
  },
})
