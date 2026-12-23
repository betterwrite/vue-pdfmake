import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  root: 'demo/',
  plugins: [
    vue()
  ],
  resolve: {
    alias: [
      {
        find: /^vue3-pdfmake$/,
        replacement: fileURLToPath(new URL('./dist/index.js', import.meta.url)),
      },
      {
        find: /^vue3-pdfmake\/dist\/standard-fonts\/(.+)$/,
        replacement: fileURLToPath(new URL('./dist/standard-fonts/', import.meta.url)) + '$1.js',
      },
    ],
  },
})
