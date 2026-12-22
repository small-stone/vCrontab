import { pageUrl, type Page } from './routes'
import type { CronLocale } from '../src'

type HeadTag = {
  tag: 'meta' | 'link' | 'script'
  attrs: Record<string, string>
  text?: string
}

const copy: Record<CronLocale, Record<Page, [title: string, description: string]>> = {
  'zh-CN': {
    builder: [
      'Quartz Cron 表达式在线生成器与 Vue 3 编辑器',
      '可视化编辑 6 或 7 个字段的 Quartz Cron 表达式，或粘贴已有规则检查语法。按本地时区预览接下来最多 5 次执行时间，支持作为 Vue 3 组件接入。',
    ],
    examples: [
      'Quartz Cron 表达式示例库与常用定时规则',
      '查找每 15 分钟、周一至周五、每月最后一天或第二个周五等定时任务示例。在生成器中调整规则、预览执行时间并复制 Cron 表达式。',
    ],
    guide: [
      'Vue 3 Cron 编辑器接入指南',
      '通过 npm 安装 vCrontab，在 Vue 3 表单中用 v-model 同步表达式，或在弹窗中确认后保存。示例涵盖字段隐藏、中英文切换和全局注册。',
    ],
    api: [
      'Vue 3 Cron 组件与 TypeScript 函数 API',
      '查阅 vCrontab 的组件属性、事件和字段类型。使用 parseCron 校验表达式，formatCron 拼接字段，nextRuns 计算后续执行时间。',
    ],
    syntax: [
      'Quartz Cron 表达式语法与字段范围',
      '了解 6 个必填字段、可选年份、星期编号和步长。用 L、W、# 表示月末、最近工作日和每月第二个周五等规则，学习转换五字段 Unix Cron。',
    ],
    migration: [
      'Vue 3 迁移指南（0.x 升级到 1.x）',
      '将旧版 Cron 编辑器迁移到 Vue 3，更新依赖、组件注册和样式导入。通过示例核对已保存的星期编号、年月日和未来执行时间。',
    ],
  },
  en: {
    builder: [
      'Quartz Cron Expression Builder for Vue 3',
      'Build or validate a Quartz cron expression in a visual editor. Preview up to five runs in local time, then copy the schedule or use the Vue 3 component.',
    ],
    examples: [
      'Quartz Cron Expression Examples',
      'Find schedules for 15-minute intervals, weekdays, month-end and the second Friday of each month. Edit an example, preview run times and copy the expression.',
    ],
    guide: [
      'Set Up the Cron Editor in Vue 3',
      'Install vCrontab with npm, sync a form with v-model or save on confirmation in a dialog. Learn to hide fields, switch languages and register the editor globally.',
    ],
    api: [
      'Vue 3 Cron Component and TypeScript API',
      'Explore vCrontab props, events and field types. Use parseCron, formatCron and nextRuns to validate expressions, format fields and calculate upcoming runs.',
    ],
    syntax: [
      'Quartz Cron Syntax and Field Ranges',
      'Learn weekday numbering, steps, the optional year and special rules for month-end and weekdays. See how to convert a five-field Unix cron expression.',
    ],
    migration: [
      'Upgrading from 0.x to 1.x with Vue 3',
      'Update dependencies, component registration and styles for Vue 3. Check weekday numbering, date ranges and run times in saved cron schedules.',
    ],
  },
}

const root = 'https://small-stone.github.io/vCrontab'

export function metadata(page: Page, locale: CronLocale) {
  const [heading, description] = copy[locale][page]
  const title = `${heading} | vCrontab`
  const url = pageUrl(page, locale)
  const en = locale === 'en'
  const article = page !== 'builder' && page !== 'examples'
  const image = `${root}/assets/vcrontab${en ? '-en' : ''}.png`
  const alt = en
    ? 'vCrontab showing a 15-minute schedule and the next five runs'
    : 'vCrontab 编辑器显示每 15 分钟执行一次的规则和未来 5 次执行时间'
  const tags: HeadTag[] = []
  function meta(name: string, content: string) {
    const key = name.startsWith('og:') ? 'property' : 'name'
    tags.push({ tag: 'meta', attrs: { [key]: name, content } })
  }

  meta('description', description)
  tags.push({ tag: 'link', attrs: { rel: 'canonical', href: url } })
  for (const hreflang of ['zh-CN', 'en', 'x-default'] as const) {
    const href = pageUrl(page, hreflang === 'x-default' ? 'zh-CN' : hreflang)
    tags.push({ tag: 'link', attrs: { rel: 'alternate', hreflang, href } })
  }
  const markdown =
    page === 'builder'
      ? root + (en ? '/README.en.md' : '/README.md')
      : page === 'examples'
        ? url + 'schedules.md'
        : root + '/docs/' + (en ? 'en/' : '') + page + '.md'
  tags.push({ tag: 'link', attrs: { rel: 'alternate', type: 'text/markdown', href: markdown } })

  meta('og:type', article ? 'article' : 'website')
  meta('og:url', url)
  meta('og:site_name', 'vCrontab')
  meta('og:locale', en ? 'en_US' : 'zh_CN')
  meta('og:locale:alternate', en ? 'zh_CN' : 'en_US')
  meta('twitter:card', 'summary_large_image')
  for (const prefix of ['og', 'twitter']) {
    meta(`${prefix}:title`, title)
    meta(`${prefix}:description`, description)
    meta(`${prefix}:image`, image)
    meta(`${prefix}:image:alt`, alt)
  }
  meta('og:image:type', 'image/png')
  meta('og:image:width', '1968')
  meta('og:image:height', '1414')

  const source = {
    '@type': 'SoftwareSourceCode',
    '@id': 'https://github.com/small-stone/vCrontab#source',
    name: 'vCrontab',
    url: 'https://www.npmjs.com/package/vcrontab',
    codeRepository: 'https://github.com/small-stone/vCrontab',
    license: 'https://github.com/small-stone/vCrontab/blob/master/LICENSE',
    programmingLanguage: 'TypeScript',
    runtimePlatform: 'Vue 3.3+ (3.x)',
  }
  const schema = {
    '@context': 'https://schema.org',
    '@type': article ? 'TechArticle' : page === 'builder' ? 'WebApplication' : 'CollectionPage',
    name: page === 'builder' ? 'vCrontab' : heading,
    description,
    url,
    image,
    inLanguage: locale,
    isAccessibleForFree: true,
    ...(article && { headline: heading, about: source }),
    ...(page === 'builder' && {
      applicationCategory: 'DeveloperApplication',
      isBasedOn: source,
      operatingSystem: 'Any',
      browserRequirements: 'JavaScript',
      screenshot: image,
    }),
  }
  tags.push({
    tag: 'script',
    attrs: { type: 'application/ld+json' },
    text: JSON.stringify(schema).replace(/</g, '\\u003c'),
  })
  return { title, tags }
}
