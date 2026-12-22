<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { nextRuns, type CronLocale } from '../cron'
import { weekdays } from '../editor'
import Icon from './Icon.vue'

const props = defineProps<{ expression: string; locale: CronLocale }>()
const isEn = computed(() => props.locale === 'en')
const dates = ref<Date[]>([])
const zone = ref('')
const pad = (value: number) => String(value).padStart(2, '0')
const dateText = (date: Date) =>
  [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
const timeText = (date: Date) =>
  [date.getHours(), date.getMinutes(), date.getSeconds()].map(pad).join(':')
const ready = ref(false)
onMounted(() => {
  ready.value = true
})

// Recompute on a scheduled boundary. Very distant runs still resync each hour.
watch(
  [ready, () => props.expression],
  ([mounted, expression], _, onCleanup) => {
    if (!mounted) return
    let timer: ReturnType<typeof setTimeout>
    function refresh() {
      const now = new Date()
      const offset = -now.getTimezoneOffset()
      zone.value =
        'UTC' +
        (offset >= 0 ? '+' : '−') +
        Math.floor(Math.abs(offset) / 60) +
        (offset % 60 ? ':' + pad(Math.abs(offset) % 60) : '')
      dates.value = expression ? nextRuns(expression, now) : []
      const first = dates.value[0]
      if (first) timer = setTimeout(refresh, Math.min(3600000, first.getTime() - now.getTime() + 20))
    }
    refresh()
    onCleanup(() => clearTimeout(timer))
  },
  { immediate: true },
)
</script>
<template>
  <section class="vc-panel preview">
    <div class="vc-heading">
      <h3><Icon name="clock" />{{ isEn ? 'Next runs' : '执行时间预览' }}</h3>
      <span class="zone"><Icon name="globe" />{{ zone }}</span>
    </div>
    <ol v-if="dates.length" class="timeline">
      <li v-for="date of dates" :key="date.getTime()">
        <span>{{ dateText(date) }}</span>
        <span class="weekday">{{ weekdays[locale][date.getDay()] }}</span>
        <strong>{{ timeText(date) }}</strong>
      </li>
    </ol>
    <p v-else-if="ready" class="empty">
      {{
        !expression
          ? isEn
            ? 'Check your expression.'
            : '请先修正表达式'
          : isEn
            ? 'No upcoming runs. Check the date and year.'
            : '没有后续执行时间，请检查日期和年份。'
      }}
    </p>
  </section>
</template>
<style scoped>
.zone {
  display: flex;
  align-items: center;
  gap: 5px;
  font: 13px var(--vc-mono);
  color: var(--vc-muted);
}
.zone svg {
  width: 15px;
}
.timeline {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  display: grid;
  gap: 0;
}
.timeline li {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  height: 57px;
  padding: 0 0 0 26px;
  font: 15px var(--vc-mono);
  font-variant-numeric: tabular-nums;
}
.timeline li::before {
  content: '';
  position: absolute;
  left: 1px;
  top: calc(50% - 4px);
  height: 8px;
  width: 8px;
  background: var(--vc-ring);
  border-radius: 50%;
}
.timeline li:first-child::before {
  background: var(--vc-accent);
  box-shadow: 0 0 0 5px var(--vc-tint);
}
.timeline li:not(:last-child)::after {
  content: '';
  position: absolute;
  left: 4.5px;
  top: calc(50% + 8px);
  height: calc(100% - 16px);
  border-left: 1px dashed var(--vc-line);
}
.weekday {
  font:
    13px/1.6 system-ui,
    sans-serif;
  color: var(--vc-muted);
}
.timeline strong {
  font-weight: 600;
  margin-left: auto;
  font-size: 16px;
}
.timeline li:first-child strong {
  color: var(--vc-strong);
}
.empty {
  color: var(--vc-muted);
  text-align: center;
  line-height: 1.7;
  padding: 38px 0;
}
@container vc (max-width: 400px) {
  .timeline li {
    gap: 8px;
    font-size: 13px;
    padding-left: 19px;
    height: 46px;
  }
  .timeline strong {
    font-size: 14px;
  }
}
</style>
