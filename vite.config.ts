import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(({ mode }) => {
  // Android (Play) build is offline/local-only: alias the Firebase SDK to an
  // inert stub so no Firebase code or project config ships in the AAB.
  // The web build (default mode) uses the real SDK unchanged.
  const isAndroidBuild = mode === 'android';
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: [
        ...(isAndroidBuild
          ? [{ find: /^firebase\/(app|auth|firestore)$/, replacement: path.resolve(__dirname, 'src/firebase/nativeStub.ts') }]
          : []),
        { find: '@', replacement: path.resolve(__dirname, '.') },
      ],
    },
    build: {
      minify: 'esbuild',
      cssMinify: 'esbuild',
      sourcemap: false,
      reportCompressedSize: false,
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          // Split large third-party libraries into their own long-cacheable chunks
          // so a game update doesn't force players to re-download three.js/Firebase,
          // and the browser can fetch them in parallel.
          manualChunks(id: string) {
            if (!id.includes('node_modules')) return undefined;
            // Dynamically imported (victory-only): keep in its own async chunk.
            if (id.includes('/canvas-confetti/')) return undefined;
            if (id.includes('/three/')) return 'three';
            if (id.includes('/firebase/') || id.includes('/@firebase/')) return 'firebase';
            if (id.includes('/react-dom/') || id.includes('/react/') || id.includes('/scheduler/')) return 'react';
            if (id.includes('/lucide-react/')) return 'ui';
            return 'vendor';
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
