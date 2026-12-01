import { defineConfig, type PluginOption } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { visualizer } from 'rollup-plugin-visualizer';
import { fileURLToPath, URL } from 'node:url';

const isAnalyze = process.env.ANALYZE === 'true';

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    ...(isAnalyze
      ? [
          visualizer({
            filename: 'dist/stats.html',
            gzipSize: true,
            brotliSize: true,
            open: false
          }) as PluginOption
        ]
      : [])
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@vexa/tokens': fileURLToPath(new URL('./src/core/tokens/index.ts', import.meta.url)),
      '@vexa/mock-data': fileURLToPath(new URL('./src/core/mock-data/index.ts', import.meta.url)),
      '@vexa/sdk': fileURLToPath(new URL('./src/core/sdk/index.ts', import.meta.url))
    }
  },
  optimizeDeps: {
    holdUntilCrawlEnd: true,
    include: [
      'vue',
      'vue-router',
      '@lucide/vue',
      'leaflet',
      'echarts/core',
      'echarts/charts',
      'echarts/components',
      'echarts/renderers',
      'echarts/features'
    ]
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'zrender', test: /node_modules[\\/]zrender/ },
            { name: 'echarts-charts', test: /node_modules[\\/]echarts[\\/]lib[\\/](chart|component)/ },
            { name: 'echarts-core', test: /node_modules[\\/]echarts/ },
            { name: 'leaflet', test: /node_modules[\\/]leaflet/ },
            { name: 'vue-vendor', test: /node_modules[\\/](vue|vue-router)[\\/]/ }
          ]
        }
      }
    }
  }
});
