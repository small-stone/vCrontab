<script setup lang="ts">
import { computed, defineAsyncComponent, onUnmounted, shallowRef } from 'vue'
import { version } from '../package.json'
import VCrontab from '../src'
import Icon from '../src/components/Icon.vue'
import FlipClock from './FlipClock.vue'
import ExamplesPage from './ExamplesPage.vue'
import { examples } from './examples'

const DocsPage = defineAsyncComponent(() => import('./DocsPage.vue'))
const repo = 'https://github.com/small-stone/vCrontab'
const nav = [
  { path: '', label: '生成器' },
  { path: 'examples', label: '示例库' },
  { path: 'docs', label: '使用文档' },
]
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
  route.value = nav.some((entry) => url.split('/')[0] === entry.path) ? url : ''
  document.title =
    'vCrontab · ' +
    (page.value === 'docs' ? '使用文档' : page.value === 'examples' ? '示例库' : 'Cron 表达式生成器')
  window.scrollTo(0, 0)
}
navigate()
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
      <a class="brand" href="#/"><img src="/logo.svg" alt="" width="36" height="36" />vCrontab</a>
      <span class="version">v{{ version }}</span>
      <nav aria-label="主导航">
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
        <a :href="repo" target="_blank" rel="noopener" aria-label="GitHub 仓库" title="GitHub 仓库">
          <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true">
            <path
              d="M12 .7a11.6 11.6 0 00-3.66 22.61c.58.11.79-.25.79-.56v-2.16c-3.23.7-3.91-1.37-3.91-1.37-.52-1.34-1.29-1.7-1.29-1.7-1.06-.72.08-.7.08-.7 1.16.08 1.78 1.2 1.78 1.2 1.03 1.77 2.71 1.26 3.37.96.11-.75.41-1.26.74-1.55-2.58-.3-5.29-1.29-5.29-5.73 0-1.27.45-2.31 1.2-3.12-.12-.3-.52-1.47.12-3.07 0 0 .98-.31 3.19 1.19a11 11 0 015.81 0c2.21-1.5 3.18-1.19 3.18-1.19.64 1.6.24 2.77.12 3.07.75.81 1.2 1.85 1.2 3.12 0 4.46-2.72 5.43-5.31 5.72.42.37.79 1.08.79 2.18v3.15c0 .31.21.68.8.56A11.6 11.6 0 0012 .7Z"
            />
          </svg>
        </a>
        <button :aria-label="dark ? '切换浅色模式' : '切换深色模式'" @click="changeTheme(!dark)">
          <Icon :name="dark ? 'sun' : 'moon'" />
        </button>
      </div>
    </div>
  </header>
  <main class="wrap">
    <DocsPage v-if="page === 'docs'" :page="route.split('/')[1] ?? 'guide'" />
    <ExamplesPage v-else-if="page === 'examples'" @load="load" />
    <template v-else>
      <section class="hero">
        <div class="intro">
          <h1>Cron 表达式生成器</h1>
          <p>可视化配置 Quartz 表达式，实时预览未来 5 次执行时间。</p>
          <div class="chips" role="group" aria-label="常用表达式">
            <button
              v-for="item in examples.slice(0, 4)"
              :key="item.value"
              :aria-pressed="cron === item.value"
              @click="load(item.value)"
            >
              {{ item.name }}
            </button>
            <a href="#/examples">更多示例 <Icon name="arrow" /></a>
          </div>
        </div>
        <FlipClock class="art" />
      </section>
      <VCrontab :key="revision" v-model="cron" :show-actions="false" />
    </template>
  </main>
  <footer class="wrap">
    <span>vCrontab <span class="dot">·</span> MIT License</span>
    <a href="#/docs/guide"><Icon name="book" />Vue 3 接入指南</a>
  </footer>
</template>
