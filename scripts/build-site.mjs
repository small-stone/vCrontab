import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

// Compile both bundles in production mode so Vue's scoped CSS identifiers match.
await build()
const temp = await mkdtemp(resolve('node_modules/.vcrontab-ssr-'))
try {
  await build({
    build: {
      ssr: resolve('site/prerender.ts'),
      outDir: temp,
      copyPublicDir: false,
      rolldownOptions: { output: { entryFileNames: 'render.mjs' } },
    },
  })
  const { renderSite } = await import(pathToFileURL(join(temp, 'render.mjs')).href)
  const files = await renderSite(await readFile('dist/index.html', 'utf8'))
  for (const [path, content] of files) {
    const file = join('dist', path)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, content)
  }
  const pages = [...files.keys()].filter((path) => path.endsWith('index.html'))
  console.log('Prerendered', pages.length, 'pages with a sitemap and Markdown examples')
} finally {
  await rm(temp, { recursive: true, force: true })
}
