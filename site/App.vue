<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, shallowRef } from 'vue'
import { version } from '../package.json'
import VCrontab from '../src'
import Icon from '../src/components/Icon.vue'
import FlipClock from './FlipClock.vue'
import ExamplesPage from './ExamplesPage.vue'
import { examples } from './examples'
import { messages } from './i18n'
import { pagePath, type Route } from './routes'
import BuilderGuide from './BuilderGuide.vue'

const DocsPage = defineAsyncComponent(() => import('./DocsPage.vue'))
const repo = 'https://github.com/small-stone/vCrontab'
const props = defineProps<Route>()
const emit = defineEmits<{ openBuilder: [] }>()
const t = computed(() => messages[props.locale])
const target = computed(() => (props.locale === 'en' ? 'zh-CN' : 'en'))
const versionImage = shallowRef<HTMLImageElement>()
const downloadsImage = shallowRef<HTMLImageElement>()
const versionFailed = shallowRef(false)
const downloadsFailed = shallowRef(false)
const nav = computed(
  () =>
    [
      { path: 'builder', label: t.value.builder, active: props.page === 'builder' },
      { path: 'examples', label: t.value.examples, active: props.page === 'examples' },
      {
        path: 'guide',
        label: t.value.docs,
        active: props.page !== 'builder' && props.page !== 'examples',
      },
    ] as const,
)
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
onMounted(() => {
  // A prerendered image can finish loading before Vue attaches the error handler.
  if (versionImage.value?.complete && !versionImage.value.naturalWidth) versionFailed.value = true
  if (downloadsImage.value?.complete && !downloadsImage.value.naturalWidth) downloadsFailed.value = true
  try {
    changeTheme(localStorage.getItem('vc-theme') === 'dark')
  } catch {
    /* default light */
  }
})

function load(value: string) {
  cron.value = value
  revision.value++
  if (props.page !== 'builder') emit('openBuilder')
}
</script>

<template>
  <header class="mast">
    <div class="wrap">
      <div class="identity">
        <a class="brand" :href="pagePath('builder', locale)"
          ><img :src="'./logo.svg'" alt="" width="36" height="36" />vCrontab</a
        >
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
              ref="versionImage"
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
              ref="downloadsImage"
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
          :href="pagePath(item.path, locale)"
          :aria-current="item.active ? 'page' : undefined"
        >
          {{ item.label }}
        </a>
      </nav>
      <div class="utilities">
        <a
          :href="pagePath(page, target)"
          class="locale-switch"
          :hreflang="target"
          :lang="target"
          :aria-label="t.switchLanguage"
          :title="t.switchLanguage"
        >
          <Icon name="globe" />{{ t.language }}
        </a>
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
    <DocsPage v-if="page !== 'builder' && page !== 'examples'" :locale="locale" :page="page" />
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
            <a :href="pagePath('examples', locale)">{{ t.more }} <Icon name="arrow" /></a>
          </div>
        </div>
        <FlipClock class="art" />
      </section>
      <VCrontab :key="revision" v-model="cron" :locale="locale" :show-actions="false" />
      <BuilderGuide :locale="locale" />
    </template>
  </main>
  <footer class="wrap">
    <span>vCrontab <span class="dot">·</span> MIT License</span>
    <div class="footer-links">
      <a href="./sitemap.xml">{{ t.sitemap }}</a>
      <a href="./llms.txt" lang="en">llms.txt</a>
      <a :href="pagePath('guide', locale)"><Icon name="book" />{{ t.guide }}</a>
    </div>
  </footer>
</template>
