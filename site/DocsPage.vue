<script setup lang="ts">
import { computed, onUnmounted, shallowRef, watch } from 'vue'
import MarkdownIt from 'markdown-it'
import type { CronLocale } from '../src'
import { messages } from './i18n'

const props = defineProps<{ page: string; locale: CronLocale }>()
const t = computed(() => messages[props.locale])
const pages = ['guide', 'api', 'syntax', 'migration'] as const
const current = computed(() => pages.find((key) => key === props.page) ?? pages[0])
const index = computed(() => pages.indexOf(current.value))
const sources = import.meta.glob<string>('../docs/**/*.md', { query: '?raw', import: 'default' })

const md = new MarkdownIt({ html: false })
md.renderer.rules.link_open = (tokens, i, options, _env, renderer) => {
  const token = tokens[i]
  const target = pages.find((key) => token.attrGet('href') === key + '.md')
  if (target) token.attrSet('href', '#/docs/' + target)
  return renderer.renderToken(tokens, i, options)
}
md.renderer.rules.table_open = () => '<div class="table-wrap"><table>'
md.renderer.rules.table_close = () => '</table></div>'

type Block = { html: string } | { language: string; code: string }
const languages: Record<string, string> = { vue: 'Vue', ts: 'TypeScript', text: 'Cron' }

// Render prose from the bundled Markdown only. Keep code as text for display and copying.
function renderDocument(source: string) {
  const env = {}
  // The site header replaces the language links used when reading Markdown on GitHub.
  const tokens = md.parse(source.replace(/^\*\*(?:简体中文|English)\*\* · .+$/m, ''), env)
  const result: Block[] = []
  let start = 0
  function renderProse(end: number) {
    if (start < end) result.push({ html: md.renderer.render(tokens.slice(start, end), md.options, env) })
  }
  tokens.forEach((token, i) => {
    if (token.type !== 'fence' || token.level !== 0) return
    renderProse(i)
    result.push({
      language: token.info === 'bash' ? t.value.terminal : (languages[token.info] ?? token.info),
      code: token.content.trimEnd(),
    })
    start = i + 1
  })
  renderProse(tokens.length)
  return result
}

const blocks = shallowRef<Block[]>([])
const error = shallowRef(false)
const notice = shallowRef<{ id: number; message: string }>()
let timer: ReturnType<typeof setTimeout>
onUnmounted(() => clearTimeout(timer))

watch(
  [current, () => props.locale],
  async ([doc, locale], _, onCleanup) => {
    let cancelled = false
    onCleanup(() => {
      cancelled = true
    })
    notice.value = undefined
    blocks.value = []
    error.value = false
    try {
      const folder = locale === 'en' ? '../docs/en/' : '../docs/'
      const source = await sources[folder + doc + '.md']()
      if (!cancelled) blocks.value = renderDocument(source)
    } catch {
      if (!cancelled) error.value = true
    }
  },
  { immediate: true },
)

async function copyCode(code: string, id: number, event: MouseEvent) {
  const button = event.currentTarget as HTMLButtonElement
  let message = t.value.copied
  try {
    await navigator.clipboard.writeText(code)
  } catch {
    const element = button.closest('figure')?.querySelector('code')
    if (element) window.getSelection()?.selectAllChildren(element)
    message = t.value.manual
  }
  if (!button.isConnected) return
  clearTimeout(timer)
  notice.value = { id, message }
  timer = setTimeout(() => {
    notice.value = undefined
  }, 2200)
}
</script>

<template>
  <div class="docs">
    <nav class="sidebar" :aria-label="t.contents">
      <a
        v-for="item in pages"
        :key="item"
        :href="'#/docs/' + item"
        :aria-current="item === current ? 'page' : undefined"
        >{{ t.pages[item] }}</a
      >
    </nav>
    <article class="article">
      <p v-if="error" role="alert">{{ t.error }}</p>
      <p v-else-if="!blocks.length" role="status">{{ t.loading }}</p>
      <template v-for="(block, i) in blocks" :key="i">
        <div v-if="'html' in block" class="prose" v-html="block.html"></div>
        <figure v-else class="example">
          <figcaption>
            {{ block.language }}
            <button type="button" aria-live="polite" @click="copyCode(block.code, i, $event)">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <rect x="8" y="8" width="13" height="13" rx="2" />
                <path d="M4 16a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2" />
              </svg>
              {{ notice?.id === i ? notice.message : t.copy }}
            </button>
          </figcaption>
          <pre tabindex="0"><code>{{ block.code }}</code></pre>
        </figure>
      </template>
      <nav v-if="blocks.length" class="pager" :aria-label="t.pager">
        <a v-if="index > 0" :href="'#/docs/' + pages[index - 1]">
          <span>{{ t.previous }}</span>{{ t.pages[pages[index - 1]] }}
        </a>
        <a v-if="index + 1 < pages.length" class="next" :href="'#/docs/' + pages[index + 1]">
          <span>{{ t.next }}</span>{{ t.pages[pages[index + 1]] }}
        </a>
      </nav>
    </article>
  </div>
</template>

<style scoped>
.docs {
  --link: color-mix(in srgb, var(--accent) 68%, var(--ink));
  display: grid;
  grid-template-columns: 176px minmax(0, 820px);
  gap: clamp(28px, 6vw, 72px);
  align-items: start;
  padding: 52px 0 64px;
}
.sidebar {
  display: grid;
  gap: 4px;
  position: sticky;
  top: 92px;
  border-left: 1px solid var(--line);
}
.sidebar a {
  margin-left: -1px;
  padding: 11px 18px;
  border-left: 3px solid transparent;
  text-decoration: none;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.5;
}
.sidebar a:hover {
  color: var(--ink);
}
.sidebar [aria-current] {
  color: var(--link);
  border-color: var(--accent);
  font-weight: 650;
}
.article {
  min-width: 0;
  font-size: 16px;
  line-height: 1.9;
  overflow-wrap: anywhere;
}
.prose :deep(h1),
.prose :deep(h2) {
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.025em;
  text-wrap: balance;
}
.prose :deep(h1) {
  margin: 0 0 18px;
  font-size: clamp(28px, 4vw, 36px);
}
.prose :deep(h2) {
  margin: 42px 0 12px;
  font-size: 23px;
}
.prose :deep(p),
.prose :deep(ul) {
  margin: 12px 0;
  color: color-mix(in srgb, var(--ink) 83%, var(--muted));
}
.prose :deep(ul) {
  padding-left: 1.3em;
}
.prose :deep(li) {
  margin: 8px 0;
}
.prose :deep(li::marker) {
  color: var(--accent);
}
.prose :deep(a) {
  color: var(--link);
  text-underline-offset: 4px;
  text-decoration: underline;
}
.prose :deep(a:hover) {
  text-decoration-thickness: 2px;
}
.prose :deep(code) {
  background: color-mix(in srgb, var(--ink) 6%, transparent);
  color: var(--ink);
  border-radius: 4px;
  padding: 2px 5px;
  font: 0.88em var(--mono);
}
.prose :deep(.table-wrap) {
  overflow-x: auto;
  margin: 20px 0;
  border: 1px solid var(--line);
  border-radius: 10px;
}
.prose :deep(table) {
  width: 100%;
  min-width: 500px;
  text-align: left;
  font-size: 14px;
  line-height: 1.7;
  border-collapse: collapse;
  background: var(--paper);
}
.prose :deep(th),
.prose :deep(td) {
  padding: 12px 15px;
}
.prose :deep(th) {
  background: var(--soft);
  white-space: nowrap;
}
.prose :deep(td) {
  border-top: 1px solid var(--line);
}
.prose :deep(td code) {
  white-space: nowrap;
}
.example {
  margin: 18px 0;
  border-radius: 12px;
  background: #22252b;
  color: #f5f6f7;
  overflow: hidden;
}
.example figcaption,
.example button {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #c8cdd5;
  font-size: 13px;
}
.example figcaption {
  justify-content: space-between;
  padding: 4px 12px 4px 20px;
  border-bottom: 1px solid #ffffff18;
}
.example button {
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
}
.example button:hover {
  background: #ffffff12;
  color: white;
}
.example pre {
  margin: 0;
  padding: 18px 20px;
  overflow-x: auto;
  font: 14px/1.7 var(--mono);
  outline-offset: -3px;
}
.example code {
  font: inherit;
}
.pager {
  display: flex;
  gap: 16px;
  justify-content: space-between;
  padding-top: 24px;
  margin-top: 48px;
  border-top: 1px solid var(--line);
}
.pager a {
  color: var(--ink);
  font-weight: 600;
  text-decoration: none;
}
.pager a:hover {
  color: var(--link);
}
.pager span {
  display: block;
  color: var(--muted);
  font-size: 13px;
  font-weight: 400;
}
.next {
  text-align: right;
  margin-left: auto;
}
@media (max-width: 780px) {
  .docs {
    grid-template-columns: minmax(0, 1fr);
    padding: 14px 0 40px;
  }
  .sidebar {
    position: static;
    grid-template-columns: repeat(4, 1fr);
    border-left: 0;
    border-bottom: 1px solid var(--line);
  }
  .sidebar a {
    margin: 0 0 -1px;
    padding: 10px 0;
    border-left: 0;
    border-bottom: 2px solid transparent;
    text-align: center;
    font-size: clamp(12px, 3.55vw, 15px);
  }
  .sidebar [aria-current] {
    border-bottom-color: var(--accent);
  }
  .article {
    font-size: 15px;
  }
  .prose :deep(h2) {
    margin-top: 32px;
    font-size: 20px;
  }
  .example pre {
    padding: 14px;
    font-size: 13px;
  }
  .example figcaption {
    padding: 4px 8px 4px 14px;
  }
}
</style>
