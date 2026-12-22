import { computed, onUnmounted, shallowRef } from 'vue'
import type { CronLocale } from '../src'

const zh = {
  language: 'EN',
  switchLanguage: 'Switch to English',
  navigation: '主导航',
  builder: '生成器',
  examples: '示例库',
  docs: '使用文档',
  repository: 'GitHub 仓库',
  npmVersion: 'npm 版本',
  npmDownloads: 'npm 月下载量',
  light: '切换浅色模式',
  dark: '切换深色模式',
  heading: 'Cron 表达式生成器',
  description: '可视化配置 Quartz 表达式，实时预览未来 5 次执行时间。',
  presets: '常用表达式',
  more: '更多示例',
  guide: 'Vue 3 接入指南',
  examplesIntro: '选择一个示例，在生成器中调整规则、查看执行时间或复制表达式。',
  filter: '按执行频率筛选',
  groups: {
    all: '全部',
    interval: '间隔',
    daily: '每天',
    weekly: '每周',
    monthly: '每月',
    yearly: '每年',
  },
  contents: '文档目录',
  pages: { guide: '快速开始', api: '组件 API', syntax: 'Cron 语法', migration: '迁移指南' },
  loading: '正在加载文档…',
  error: '文档加载失败，请刷新页面重试。',
  terminal: '终端',
  copy: '复制代码',
  copied: '已复制',
  manual: '请手动复制',
  pager: '相邻文档',
  previous: '上一篇',
  next: '下一篇',
}

const en: typeof zh = {
  language: '中文',
  switchLanguage: '切换到简体中文',
  navigation: 'Main navigation',
  builder: 'Builder',
  examples: 'Examples',
  docs: 'Docs',
  repository: 'GitHub repository',
  npmVersion: 'npm version',
  npmDownloads: 'Monthly npm downloads',
  light: 'Switch to light mode',
  dark: 'Switch to dark mode',
  heading: 'Cron Expression Builder',
  description: 'Build a Quartz cron expression and preview the next five runs.',
  presets: 'Example schedules',
  more: 'More examples',
  guide: 'Vue 3 guide',
  examplesIntro:
    'Open an example in the builder to edit the schedule, preview the next runs, or copy the expression.',
  filter: 'Filter by frequency',
  groups: {
    all: 'All',
    interval: 'Intervals',
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
    yearly: 'Yearly',
  },
  contents: 'Documentation',
  pages: { guide: 'Get started', api: 'API', syntax: 'Cron syntax', migration: 'Migration' },
  loading: 'Loading documentation…',
  error: 'Could not load the documentation. Refresh the page to try again.',
  terminal: 'Terminal',
  copy: 'Copy code',
  copied: 'Copied',
  manual: 'Copy manually',
  pager: 'More documentation',
  previous: 'Previous',
  next: 'Next',
}

export const messages = { 'zh-CN': zh, en }

function readLocale(fallback: CronLocale): CronLocale {
  const lang = new URLSearchParams(location.search).get('lang')
  if (lang === 'en' || lang === 'zh-CN') return lang
  try {
    const saved = localStorage.getItem('vc-lang')
    if (saved === 'en' || saved === 'zh-CN') return saved
  } catch {
    // URL-based switching still works when storage is disabled.
  }
  return fallback
}

export function useSiteLocale() {
  const locale = shallowRef(readLocale('zh-CN'))
  const t = computed(() => messages[locale.value])
  const target = computed(() => (locale.value === 'en' ? 'zh-CN' : 'en'))

  function switchLanguage() {
    const url = new URL(location.href)
    locale.value = target.value
    url.searchParams.set('lang', locale.value)
    history.replaceState(history.state, '', url)
    try {
      localStorage.setItem('vc-lang', locale.value)
    } catch {
      // The current URL already carries the selection.
    }
  }

  function restoreLanguage() {
    locale.value = readLocale(locale.value)
  }
  window.addEventListener('popstate', restoreLanguage)
  onUnmounted(() => window.removeEventListener('popstate', restoreLanguage))
  return { locale, t, target, switchLanguage }
}
