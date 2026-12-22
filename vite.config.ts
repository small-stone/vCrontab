import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { sitemapXml } from './site/routes.ts'

// Serve the same discovery files during development and on GitHub Pages.
function projectIndex(): Plugin {
  const file = new URL('./llms.txt', import.meta.url)
  return {
    name: 'vcrontab-index',
    apply: (config) => !config.build?.ssr,
    configureServer(server) {
      server.middlewares.use('/sitemap.xml', (_request, response) => {
        response.setHeader('Content-Type', 'application/xml; charset=utf-8')
        response.end(sitemapXml())
      })
      server.middlewares.use('/llms.txt', (_request, response) => {
        response.setHeader('Content-Type', 'text/plain; charset=utf-8')
        response.end(readFileSync(file))
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml() })
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: readFileSync(file) })
    },
  }
}

export default defineConfig(({ mode }) => ({
  base: './',
  root: ['test', 'library'].includes(mode) ? '.' : 'site',
  plugins: [vue(), mode !== 'library' && mode !== 'test' && projectIndex()],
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
      : { outDir: '../dist', emptyOutDir: true, cssCodeSplit: false },
}))
