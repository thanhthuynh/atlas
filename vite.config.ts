import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

function readBuildCommit(): string {
  try {
    return execFileSync('git', ['rev-parse', '--short=7', 'HEAD']).toString().trim()
  } catch {
    return 'unknown'
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  build: {
    target: 'es2022',
    sourcemap: true,
    rolldownOptions: {
      output: {
        // Split heavy, rarely-changing vendor code out of the app entry so the
        // main chunk stays well under Vite's 500 kB warning and vendors cache
        // independently of app deploys. The first group to match a module keeps it.
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            {
              name: 'vendor-motion',
              test: /[\\/]node_modules[\\/](motion|motion-dom|motion-utils|framer-motion)[\\/]/,
            },
          ],
        },
      },
    },
  },
  define: {
    __BUILD_COMMIT__: JSON.stringify(readBuildCommit()),
  },
})
