import type { CronLocale } from '../src'

export const docPages = ['guide', 'api', 'syntax', 'migration'] as const
export const pages = ['builder', 'examples', ...docPages] as const
export type Page = (typeof pages)[number]
export type Route = { page: Page; locale: CronLocale }

export const routes = (['zh-CN', 'en'] as const).flatMap((locale) =>
  pages.map((page) => ({ page, locale })),
)

// Every static page sets its base URL to the site directory, including in a local preview.
export function pagePath(page: Page, locale: CronLocale) {
  const path = page === 'builder' ? '' : page === 'examples' ? 'examples/' : 'docs/' + page + '/'
  return './' + (locale === 'en' ? 'en/' : '') + path
}

export function pageUrl(page: Page, locale: CronLocale) {
  return new URL(pagePath(page, locale), 'https://small-stone.github.io/vCrontab/dist/').href
}

export function sitemapXml() {
  const links = routes.map(({ page, locale }) => '  <url><loc>' + pageUrl(page, locale) + '</loc></url>')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...links,
    '</urlset>',
    '',
  ].join('\n')
}
