import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Library mode leaves `process.env.NODE_ENV` in bundled dependencies, and a browser has no `process`.
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    lib: { entry: 'src/App.tsx', formats: ['es'], fileName: () => 'index.mjs' },
    outDir: 'dist',
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'lucide-react', '@kirocrew/app-sdk'],
    },
  },
  test: { include: ['src/**/*.test.ts'] },
})
