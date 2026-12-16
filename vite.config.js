import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build`         -> production build in dist/ (BrowserRouter, for your domain)
// `npm run build:preview` -> dist-preview/ with relative paths + hash routing
// `npm run build:single`  -> one self-contained HTML file (hash routing)

// Long-lived vendor chunks: they change rarely, so repeat visitors keep them in cache.
function manualChunks(id) {
  // Vite/Rollup runtime helpers must live in an always-loaded chunk, otherwise they can drag
  // a heavy chunk (e.g. Three.js) into the first page load.
  if (id.includes('vite/preload-helper') || id.includes('commonjsHelpers') || id.includes('vite/modulepreload-polyfill')) return 'vendor-react'
  if (!id.includes('node_modules')) return
  if (/[\\/](three|@react-three|three-stdlib|maath|troika|camera-controls|meshline|stats-gl|@monogrid|zustand|suspend-react|its-fine)[\\/]/.test(id)) return 'vendor-3d'
  if (/[\\/](react|react-dom|scheduler|react-router|react-router-dom|@remix-run)[\\/]/.test(id)) return 'vendor-react'
  if (/[\\/](framer-motion|motion-dom|motion-utils)[\\/]/.test(id)) return 'vendor-motion'
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  base: mode === 'preview' ? './' : '/',
  build: {
    outDir: mode === 'single' ? 'dist-single' : mode === 'preview' ? 'dist-preview' : 'dist',
    target: 'es2019',
    cssCodeSplit: true,
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
    rollupOptions: mode === 'single' ? {} : { output: { manualChunks } },
    ...(mode === 'single' ? { assetsInlineLimit: 100000000 } : {}),
  },
}))
