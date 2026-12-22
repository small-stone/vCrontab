import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { JSDOM } from 'jsdom'

const base = 'https://small-stone.github.io/vCrontab/dist/'
const routes = ['', 'examples/', 'docs/guide/', 'docs/api/', 'docs/syntax/', 'docs/migration/']
const read = (file) => readFile(new URL('../dist/' + file, import.meta.url), 'utf8')
const sitemap = new JSDOM(await read('sitemap.xml'), { contentType: 'application/xml' })
const locations = [...sitemap.window.document.querySelectorAll('urlset > url > loc')].map((el) =>
  el.textContent.trim(),
)
const urls = routes.flatMap((route) => [base + route, base + 'en/' + route])
assert.deepEqual(locations.sort(), urls.sort(), 'Sitemap must contain each public URL once')

const titles = new Set()
const descriptions = new Set()
const links = new Map()
for (const url of urls) {
  const path = url.slice(base.length)
  const route = path.replace(/^en\//, '')
  const en = path !== route
  // JSDOM leaves scripts disabled, so all checks use only the initial HTML.
  const { document } = new JSDOM(await read(path + 'index.html'), { url }).window
  function tag(selector, attr = 'content') {
    const items = document.head.querySelectorAll(selector)
    assert.equal(items.length, 1, url + ' ' + selector)
    const value = items[0].getAttribute(attr)?.trim()
    assert.ok(value, url + ' missing ' + selector)
    return value
  }
  assert.equal(document.documentElement.lang, en ? 'en' : 'zh-CN', url)
  assert.ok(document.title.trim(), url)
  titles.add(document.title.trim())
  descriptions.add(tag('meta[name="description"]'))
  assert.equal(tag('link[rel="canonical"]', 'href'), url)
  for (const lang of ['zh-CN', 'en', 'x-default']) {
    const href = tag(`link[rel="alternate"][hreflang="${lang}"]`, 'href')
    assert.equal(href, base + (lang === 'en' ? 'en/' : '') + route)
  }
  assert.equal(tag('meta[property="og:url"]'), url)
  for (const key of ['title', 'description', 'image']) tag(`meta[property="og:${key}"]`)
  const data = [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((script) =>
    JSON.parse(script.textContent),
  )
  assert.ok(
    data.some((item) => item.url === url && item['@type']),
    url + ' JSON-LD',
  )

  const markdown = tag('link[rel="alternate"][type="text/markdown"]', 'href')
  const project = new URL('../', base).href
  assert.ok(markdown.startsWith(project) && markdown.endsWith('.md'))
  const source = await readFile(new URL('../' + markdown.slice(project.length), import.meta.url), 'utf8')
  assert.match(source, /^# /)
  for (const asset of document.querySelectorAll(
    'script[src],link[rel="stylesheet"],link[rel="icon"],link[rel="sitemap"],link[rel="describedby"]',
  )) {
    const href = asset.src || asset.href
    assert.ok(href.startsWith(base), url + ' invalid asset path ' + href)
    await read(href.slice(base.length))
  }

  const main = document.querySelector('main')
  assert.ok(main?.querySelector('h1')?.textContent.trim(), url + ' missing heading')
  assert.ok(main.querySelector('p')?.textContent.trim(), url + ' missing prose')
  if (route === 'examples/') {
    const schedules = main.querySelectorAll('.collection code')
    assert.equal(schedules.length, 16)
    for (const code of schedules) assert.ok(source.includes('`' + code.textContent + '`'))
  }
  if (route.startsWith('docs/')) {
    assert.ok(main.querySelector('pre code')?.textContent.trim(), url + ' missing code sample')
  }
  assert.equal(main.querySelectorAll('h1').length, 1)
  const hrefs = new Set([...document.querySelectorAll('a[href]')].map((a) => a.href))
  assert.ok(hrefs.has(base + (en ? '' : 'en/') + route), url + ' missing language link')
  for (const href of hrefs) {
    if (href.startsWith(base))
      assert.ok(
        urls.includes(href) || href === base + 'llms.txt' || href === base + 'sitemap.xml',
        'Unexpected internal link ' + href,
      )
  }
  links.set(url, hrefs)
}
assert.equal(titles.size, urls.length, 'Duplicate page title')
assert.equal(descriptions.size, urls.length, 'Duplicate page description')

// Follow the actual links, with each page's <base>, starting at the Chinese builder.
const reachable = new Set([base])
for (const url of reachable) {
  for (const href of links.get(url)) if (links.has(href)) reachable.add(href)
}
assert.deepEqual(reachable, new Set(urls), 'Some pages cannot be reached through HTML links')
console.log('Verified sitemap, metadata, content and crawlable links for', urls.length, 'static pages')
