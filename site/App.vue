<script setup lang="ts">
import { computed, defineAsyncComponent, onUnmounted, shallowRef, watchEffect } from 'vue'
import { version } from '../package.json'
import VCrontab from '../src'
import Icon from '../src/components/Icon.vue'
import FlipClock from './FlipClock.vue'
import ExamplesPage from './ExamplesPage.vue'
import { examples } from './examples'
import { useSiteLocale } from './i18n'

const DocsPage = defineAsyncComponent(() => import('./DocsPage.vue'))
const repo = 'https://github.com/small-stone/vCrontab'
const { locale, t, target, switchLanguage } = useSiteLocale()
const versionFailed = shallowRef(false)
const downloadsFailed = shallowRef(false)
const nav = computed(() => [
  { path: '', label: t.value.builder },
  { path: 'examples', label: t.value.examples },
  { path: 'docs', label: t.value.docs },
])
const route = shallowRef('')
const page = computed(() => route.value.split('/')[0])
const cron = shallowRef(examples[0].value)
const revision = shallowRef(0)
const dark = shallowRef(false)
function changeTheme(value: boolean) {
  dark.value = value
  document.documentElement.dataset.theme = value ? 'dark' : 'light'
  try {
    localStorage.setItem('vc-theme', document.documentElement.dataset.theme)
  } catch {
    /* storage disabled */
  }
}
try {
  changeTheme(localStorage.getItem('vc-theme') === 'dark')
} catch {
  /* default light */
}
function navigate() {
  const url = location.hash.slice(2)
  route.value = nav.value.some((entry) => url.split('/')[0] === entry.path) ? url : ''
  window.scrollTo(0, 0)
}
navigate()
watchEffect(() => {
  document.documentElement.lang = locale.value
  const title =
    page.value === 'docs' ? t.value.docs : page.value === 'examples' ? t.value.examples : t.value.heading
  document.title = 'vCrontab · ' + title
  document.querySelector('meta[name="description"]')?.setAttribute('content', t.value.description)
})
window.addEventListener('hashchange', navigate)
onUnmounted(() => window.removeEventListener('hashchange', navigate))
function load(value: string) {
  cron.value = value
  revision.value++
  if (page.value !== '') location.hash = '/'
}
</script>

<template>
  <header class="mast">
    <div class="wrap">
      <div class="identity">
        <a class="brand" href="#/"><img src="/logo.svg" alt="" width="36" height="36" />vCrontab</a>
        <div class="npm-badges">
          <a
            href="https://www.npmjs.com/package/vcrontab"
            target="_blank"
            rel="noopener"
            :title="t.npmVersion"
          >
            <span v-if="versionFailed">npm v{{ version }}</span>
            <img
              v-else
              src="https://img.shields.io/npm/v/vcrontab"
              :alt="t.npmVersion"
              width="80"
              height="20"
              @error="versionFailed = true"
            />
          </a>
          <a
            href="https://api.npmjs.org/downloads/point/last-month/vcrontab"
            target="_blank"
            rel="noopener"
            :title="t.npmDownloads"
          >
            <span v-if="downloadsFailed">{{ t.npmDownloads }}</span>
            <img
              v-else
              src="https://img.shields.io/npm/dm/vcrontab"
              :alt="t.npmDownloads"
              width="144"
              height="20"
              @error="downloadsFailed = true"
            />
          </a>
        </div>
      </div>
      <nav :aria-label="t.navigation">
        <a
          v-for="item of nav"
          :key="item.path"
          :href="'#/' + item.path"
          :aria-current="page === item.path ? 'page' : undefined"
        >
          {{ item.label }}
        </a>
      </nav>
      <div class="utilities">
        <button
          type="button"
          class="locale-switch"
          :lang="target"
          :aria-label="t.switchLanguage"
          :title="t.switchLanguage"
          @click="switchLanguage"
        >
          <Icon name="globe" />{{ t.language }}
        </button>
        <a :href="repo" target="_blank" rel="noopener" :aria-label="t.repository" :title="t.repository">
          <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true">
            <path
              d="M12 .7a11.6 11.6 0 00-3.66 22.61c.58.11.79-.25.79-.56v-2.16c-3.23.7-3.91-1.37-3.91-1.37-.52-1.34-1.29-1.7-1.29-1.7-1.06-.72.08-.7.08-.7 1.16.08 1.78 1.2 1.78 1.2 1.03 1.77 2.71 1.26 3.37.96.11-.75.41-1.26.74-1.55-2.58-.3-5.29-1.29-5.29-5.73 0-1.27.45-2.31 1.2-3.12-.12-.3-.52-1.47.12-3.07 0 0 .98-.31 3.19 1.19a11 11 0 015.81 0c2.21-1.5 3.18-1.19 3.18-1.19.64 1.6.24 2.77.12 3.07.75.81 1.2 1.85 1.2 3.12 0 4.46-2.72 5.43-5.31 5.72.42.37.79 1.08.79 2.18v3.15c0 .31.21.68.8.56A11.6 11.6 0 0012 .7Z"
            />
          </svg>
        </a>
        <button :aria-label="dark ? t.light : t.dark" @click="changeTheme(!dark)">
          <Icon :name="dark ? 'sun' : 'moon'" />
        </button>
      </div>
    </div>
  </header>
  <main class="wrap">
    <DocsPage v-if="page === 'docs'" :locale="locale" :page="route.split('/')[1] ?? 'guide'" />
    <ExamplesPage v-else-if="page === 'examples'" :locale="locale" @load="load" />
    <template v-else>
      <section class="hero">
        <div class="intro">
          <h1>{{ t.heading }}</h1>
          <p>{{ t.description }}</p>
          <div class="chips" role="group" :aria-label="t.presets">
            <button
              v-for="item in examples.slice(0, 4)"
              :key="item.value"
              :aria-pressed="cron === item.value"
              @click="load(item.value)"
            >
              {{ item.name[locale] }}
            </button>
            <a href="#/examples">{{ t.more }} <Icon name="arrow" /></a>
          </div>
        </div>
        <FlipClock class="art" />
      </section>
      <VCrontab :key="revision" v-model="cron" :locale="locale" :show-actions="false" />
    </template>
  </main>
  <footer class="wrap">
    <span>vCrontab <span class="dot">·</span> MIT License</span>
    <div class="footer-links">
      <a href="./llms.txt" lang="en">llms.txt</a>
      <a href="#/docs/guide"><Icon name="book" />{{ t.guide }}</a>
    </div>
  </footer>
</template>
