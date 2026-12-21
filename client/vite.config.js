import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Forward API and uploaded-file requests to the Express backend during development
    proxy: {
      '/api': 'http://localhost:5050',
      '/uploads': 'http://localhost:5050'
    }
  },
  build: {
    // The app is served from localhost or the packaged executable, so a large
    // application chunk costs nothing over a network. Keep the warning only for
    // regressions well past the current ~700 kB.
    chunkSizeWarningLimit: 800,
    // Split the vendor code so one large chunk does not dominate the bundle and
    // unchanged libraries stay cached between releases.
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('chart.js')) return 'vendor-charts'
          if (id.includes('lucide-react')) return 'vendor-icons'
          if (id.includes('react')) return 'vendor-react'
          return 'vendor'
        }
      }
    }
  }
})
