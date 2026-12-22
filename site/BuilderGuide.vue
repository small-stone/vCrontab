<script setup lang="ts">
import type { CronLocale } from '../src'
import { examples } from './examples'
import { pagePath } from './routes'

defineProps<{ locale: CronLocale }>()

const schedules = examples.filter(({ value }) =>
  ['0 */15 * * * ?', '0 0 9 ? * 2-6', '0 0 18 LW * ?'].includes(value),
)
</script>

<template>
  <div class="builder-guide" :lang="locale">
    <section>
      <h2>{{ locale === 'en' ? 'Common Quartz expressions' : '常用 Quartz 表达式' }}</h2>
      <p v-if="locale === 'en'">
        vCrontab reads six fields in order (second, minute, hour, day of month, month, day of week). Add
        a seventh field to specify the year.
      </p>
      <p v-else>
        vCrontab 支持常用的 Quartz
        语法。六个字段依次为秒、分、时、日、月、周，需要限定年份时可加上第七个字段。
      </p>
      <dl>
        <div v-for="item in schedules" :key="item.value">
          <dt>{{ item.name[locale] }}</dt>
          <dd>
            <code>{{ item.value }}</code>
          </dd>
        </div>
      </dl>
      <p v-if="locale === 'en'">
        The five-field Unix schedule <code>0 9 * * 1-5</code> runs Monday through Friday at 09:00. Add
        seconds, set the day of month to <code>?</code> and count Sunday as 1 to get
        <code>0 0 9 ? * 2-6</code>.
      </p>
      <p v-else>
        Unix 五字段表达式 <code>0 9 * * 1-5</code> 表示周一至周五 09:00 执行。补上秒，把日设为
        <code>?</code>，再按周日为 1 换算星期，即可得到 <code>0 0 9 ? * 2-6</code>。
      </p>
      <div class="links">
        <a :href="pagePath('examples', locale)">{{
          locale === 'en' ? 'Browse examples' : '浏览示例库'
        }}</a>
        <a :href="pagePath('syntax', locale)">{{
          locale === 'en' ? 'Cron syntax' : '查看 Cron 语法'
        }}</a>
      </div>
    </section>

    <section>
      <h2>{{ locale === 'en' ? 'Use vCrontab in Vue 3' : '在 Vue 3 中使用 vCrontab' }}</h2>
      <p v-if="locale === 'en'">
        Add the editor to a form or dialog in Vue 3.3+. It comes with its own styles and works without a
        UI framework.
      </p>
      <p v-else>
        vCrontab 适用于 Vue 3.3 及以上的 3.x 项目，可嵌入表单或弹窗。组件自带样式，无需安装 UI 框架。
      </p>
      <pre><code>npm install vcrontab@1</code></pre>
      <template v-if="locale === 'en'">
        <p>
          Import <code>vcrontab/style.css</code>. Use <code>v-model</code> for live edits or
          <code>@fill</code> to save only after confirmation.
        </p>
        <p>
          vCrontab previews run times in the browser’s local time zone. Your scheduler runs the jobs, so
          check its time zone before saving.
        </p>
      </template>
      <template v-else>
        <p>
          引入 <code>vcrontab/style.css</code> 后，用 <code>v-model</code> 实时同步表达式，或通过
          <code>@fill</code> 在用户确认后保存。
        </p>
        <p>vCrontab 按浏览器本地时区预览运行时间，任务由你的调度器执行。保存前请核对两者的时区。</p>
      </template>
      <div class="links">
        <a :href="pagePath('guide', locale)">{{
          locale === 'en' ? 'Vue 3 integration guide' : '阅读 Vue 3 接入指南'
        }}</a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.builder-guide {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px clamp(36px, 6vw, 88px);
  padding: 44px 0 36px;
  border-bottom: 1px solid var(--line);
  font-size: 14px;
  line-height: 1.75;
}

section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

h2,
p,
dl,
dd,
pre {
  margin: 0;
}

h2 {
  font-size: 21px;
  line-height: 1.35;
  letter-spacing: -0.025em;
}

p {
  color: var(--muted);
}

dl div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0 12px;
  padding: 5px 0;
  border-bottom: 1px solid var(--line);
}

code {
  font: 0.94em var(--mono);
  color: var(--ink);
  white-space: nowrap;
}

pre {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 12px 16px;
  font-size: 15px;
  overflow-x: auto;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  margin-top: auto;
  padding-top: 4px;
}

a {
  color: var(--strong);
  font-weight: 600;
}

a:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

@media (max-width: 820px) {
  .builder-guide {
    grid-template-columns: minmax(0, 1fr);
    padding: 32px 0;
  }
}

@media (max-width: 480px) {
  dl div {
    display: block;
    padding: 8px 0;
  }
}
</style>
