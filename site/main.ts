import { createApp, createSSRApp, h, shallowRef } from 'vue'
import App from './App.vue'
import { pageHead } from './head'
import { pagePath, routes, type Route } from './routes'
import './style.css'

// Freeze the resolved base before pushState changes the location of a nested page.
const base = document.querySelector('base')!
base.href = document.baseURI
const paths = new Map(
  routes.map((route) => [new URL(pagePath(route.page, route.locale), base.href).pathname, route]),
)
const root = document.getElementById('app')!

function currentRoute(initial = false): Route {
  const url = new URL(location.href)
  const current = paths.get(url.pathname.replace(/index\.html$/, '')) ?? routes[0]
  const legacy = url.hash.startsWith('#/')
  const lang = url.searchParams.get('lang')
  let { page, locale } = current
  if (legacy) {
    const path = url.hash.slice(2).replace(/\/$/, '')
    page =
      path === 'docs'
        ? 'guide'
        : (routes.find((item) => pagePath(item.page, 'zh-CN') === './' + (path ? path + '/' : ''))
            ?.page ?? 'builder')
    url.hash = ''
  }
  if (lang === 'en' || lang === 'zh-CN') {
    locale = lang
    url.searchParams.delete('lang')
  } else if (initial && current === routes[0]) {
    try {
      if (localStorage.getItem('vc-lang') === 'en') locale = 'en'
    } catch {
      // Storage is optional. Explicit language URLs always work.
    }
  }
  url.pathname = new URL(pagePath(page, locale), base.href).pathname
  if (url.href !== location.href) history.replaceState(history.state, '', url)
  return { page, locale }
}

const route = shallowRef(currentRoute(true))

function updateHead(next: Route) {
  document.documentElement.lang = next.locale
  document.head.querySelectorAll('[data-page]').forEach((tag) => tag.remove())
  document.head.insertAdjacentHTML('beforeend', pageHead(next))
}

function navigate(next: Route) {
  const previous = route.value
  if (previous.page === next.page && previous.locale === next.locale) return
  route.value = next
  updateHead(next)
  if (previous.page !== next.page) window.scrollTo(0, 0)
}

function openPage(next: Route) {
  const dest = new URL(pagePath(next.page, next.locale), base.href)
  if (route.value.locale !== next.locale) {
    try {
      localStorage.setItem('vc-lang', next.locale)
    } catch {
      // The language is also part of the URL.
    }
    dest.search = location.search
    history.replaceState(history.state, '', dest)
  } else if (route.value.page !== next.page) {
    history.pushState(null, '', dest)
  }
  navigate(next)
}

root.addEventListener('click', (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.shiftKey ||
    event.ctrlKey ||
    event.altKey
  )
    return
  const link = event.target instanceof Element && event.target.closest('a[href]')
  if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute('download')) return
  const url = new URL(link.href)
  if (url.origin !== location.origin || url.hash || url.search) return
  const next = paths.get(url.pathname)
  if (!next) return
  event.preventDefault()
  openPage(next)
})
window.addEventListener('popstate', () => navigate(currentRoute()))
window.addEventListener('hashchange', () => navigate(currentRoute()))

const hydrate = root.dataset.route === pagePath(route.value.page, route.value.locale)
if (!hydrate) updateHead(route.value)
const mount = hydrate ? createSSRApp : createApp
mount({
  render: () =>
    h(App, {
      ...route.value,
      onOpenBuilder: () => openPage({ page: 'builder', locale: route.value.locale }),
    }),
}).mount(root)
