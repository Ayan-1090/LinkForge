import { defineConfig } from 'vite'

const target = 'http://localhost:3000'
export default defineConfig({
  server: { proxy: { '/api': target, '/s/': target } }
})
