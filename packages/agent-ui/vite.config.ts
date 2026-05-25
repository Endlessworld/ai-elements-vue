import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@repo/shadcn-vue': resolve(__dirname, '../shadcn-vue'),
      '@repo/elements': resolve(__dirname, '../elements'),
      '@/components': resolve(__dirname, '../shadcn-vue/components'),
      '@/lib': resolve(__dirname, '../shadcn-vue/lib'),
    },
  },
  server: {
    port: 5173,
  },
})
