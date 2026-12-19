import { defineConfig } from 'vitest/config'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(dirname, 'src'),
      '@/engine': path.resolve(dirname, 'src/engine'),
      '@/ports': path.resolve(dirname, 'src/ports'),
      '@/features': path.resolve(dirname, 'src/features'),
      '@/ui': path.resolve(dirname, 'src/ui'),
      '@/lib': path.resolve(dirname, 'src/lib'),
      '@/modes': path.resolve(dirname, 'src/modes'),
      '@/adapters': path.resolve(dirname, 'src/adapters')
    }
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.js', 'src/**/*.test.jsx']
  }
})