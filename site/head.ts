import { metadata } from './metadata'
import type { Route } from './routes'

function escape(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

// The title, attributes and structured data come exclusively from the build-time page catalog.
export function pageHead({ page, locale }: Route) {
  const { title, tags } = metadata(page, locale)
  return [
    '<title data-page>' + escape(title) + '</title>',
    ...tags.map(({ tag, attrs, text }) => {
      const attributes = Object.entries(attrs).map(([key, value]) => key + '="' + escape(value) + '"')
      const open = '<' + tag + ' data-page ' + attributes.join(' ') + '>'
      return tag === 'script' ? open + text + '</script>' : open
    }),
  ].join('\n    ')
}
