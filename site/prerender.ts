import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import App from './App.vue'
import { pageHead } from './head'
import { pagePath, pageUrl, routes } from './routes'
import { examples } from './examples'
import type { CronLocale } from '../src'

function exampleMarkdown(locale: CronLocale) {
  const en = locale === 'en'
  const heading = en ? 'Quartz cron examples' : 'Quartz Cron 表达式示例'
  const syntax = en ? 'Syntax and weekday numbering' : '语法与星期编号'
  return [
    '# vCrontab · ' + heading,
    '',
    '[' +
      heading +
      '](' +
      pageUrl('examples', locale) +
      ') · [' +
      syntax +
      '](' +
      pageUrl('syntax', locale) +
      ')',
    '',
    en ? '| Schedule | Expression |' : '| 执行规则 | 表达式 |',
    '| --- | --- |',
    ...examples.map((item) => '| ' + item.name[locale] + ' | `' + item.value + '` |'),
    '',
  ].join('\n')
}

export async function renderSite(template: string) {
  const files = new Map<string, string>()
  for (const route of routes) {
    const { page, locale } = route
    const path = pagePath(page, locale)
    const depth = path.split('/').length - 2
    const base = '../'.repeat(depth) || './'
    const app = await renderToString(createSSRApp(App, route))
    const hint =
      locale === 'en'
        ? 'Enable JavaScript to edit schedules and preview run times. The examples and documentation work without it.'
        : '编辑表达式和预览执行时间需要启用 JavaScript。示例和文档可以直接阅读。'
    const notice =
      page === 'builder' || page === 'examples'
        ? '<noscript><p class="wrap notice">' + hint + '</p></noscript>'
        : ''
    const html = template
      .replace('<html lang="zh-CN">', '<html lang="' + locale + '">')
      .replace(/<base [^>]+>/, '<base href="' + base + '">')
      .replace(/<title[^>]*>.*?<\/title>/, () => pageHead(route))
      .replace(
        '<div id="app"></div>',
        () => notice + '<div id="app" data-route="' + path + '">' + app + '</div>',
      )
    if (!html.includes('data-route=') || !html.includes('rel="canonical"')) {
      throw new Error('Missing page markup for ' + path)
    }
    files.set(path + 'index.html', html)
    if (page === 'examples') files.set(path + 'schedules.md', exampleMarkdown(locale))
  }
  return files
}
