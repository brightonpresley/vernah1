import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    const isProd = mode === 'production';

    // Build plugins array dynamically to optionally include analyzer
    const pluginsList: any[] = [react()];
    const shouldAnalyze = env.VITE_ANALYZE === 'true' || process.env.ANALYZE === 'true';
    if (shouldAnalyze) {
      pluginsList.push(visualizer({ filename: 'dist/stats.html', open: true }));
    }

    return {
      base: env.VITE_BASE_URL || '/',
      server: {
        port: Number(env.VITE_DEV_PORT) || 3000,
        host: '0.0.0.0',
      },
      plugins: pluginsList,
      // IMPORTANT: do NOT inject server secrets into client bundles.
      // Use server-side environment variables (e.g., in an API) or expose
      // only non-sensitive public vars prefixed with VITE_.
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        target: 'es2022',
        minify: 'esbuild',
        sourcemap: isProd ? false : 'inline',
        chunkSizeWarningLimit: 600,
        rollupOptions: {
          output: {
            manualChunks(id) {
              if (id.includes('node_modules')) {
                return 'vendor';
              }
            }
          }
        }
      }
    };
});
