import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => ({
  base: './',
  root: ['test', 'library'].includes(mode) ? '.' : 'site',
  plugins: [vue()],
  build:
    mode === 'library'
      ? {
          outDir: 'lib',
          copyPublicDir: false,
          lib: {
            entry: 'src/index.ts',
            formats: ['es', 'cjs'],
            fileName: 'vcrontab',
            cssFileName: 'style',
          },
          rolldownOptions: { external: ['vue'], output: { exports: 'named' } },
        }
      : { outDir: '../dist', emptyOutDir: true },
}))
