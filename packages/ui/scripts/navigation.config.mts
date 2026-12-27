import { resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    vue(),
  ],
  build: {
    outDir: 'dist/navigation',
    lib: {
      entry: {
        index: resolve(import.meta.dirname, '../navigation/index.ts'),
        vue: resolve(import.meta.dirname, '../navigation/vue.ts'),
      },
      formats: ['es'],
      fileName: (_, name) => `${name}.mjs`,
      cssFileName: 'navigation',
    },
    rolldownOptions: {
      external: ['vue', 'vue-router'],
    },
  },
})
