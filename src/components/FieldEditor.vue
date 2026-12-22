<script setup lang="ts">
import { computed } from 'vue'
import { fieldLimits, type CronLocale, type Field } from '../cron'
import { english, weekdays } from '../editor'
import NumberControl from './NumberControl.vue'

const props = defineProps<{ field: Field; value: string; locale: CronLocale }>()
const emit = defineEmits<{ change: [value: string] }>()
const en = computed(() => props.locale === 'en')
const t = (zh: string, eng: string) => (en.value ? eng : zh)
const limits = computed(() => fieldLimits[props.field])
const unit = computed(() => t(limits.value.label, english[props.field].toLowerCase()))
const names = computed(() => (props.field === 'week' ? weekdays[props.locale] : undefined))
const start = computed(() =>
  props.field === 'year' ? Math.min(new Date().getFullYear(), limits.value.max - 1) : limits.value.min,
)
const stepMax = computed(() =>
  props.field === 'year' ? limits.value.max - limits.value.min + 1 : limits.value.max,
)
const numbers = computed(() =>
  Array.from({ length: limits.value.max - limits.value.min + 1 }, (_, i) => limits.value.min + i),
)
const mode = computed(() => {
  const v = props.value
  if (['', '*', '?', 'L', 'LW'].includes(v)) return v
  if (/^\d+(,\d+)*$/.test(v)) return 'list'
  if (/^\d+-\d+$/.test(v)) return 'range'
  if (/^(\*|\d+)\/\d+$/.test(v)) return 'step'
  if (v.includes('#')) return 'nth'
  if (v.endsWith('L')) return 'last'
  if (v.endsWith('W')) return 'near'
  return 'custom'
})

const values = computed(() => props.value.match(/\d+/g)?.map(Number) ?? [])
const rangeStart = computed(() => (mode.value === 'range' ? values.value[0] : start.value))
const rangeEnd = computed(() =>
  mode.value === 'range' ? values.value[1] : Math.min(start.value + 5, limits.value.max),
)
const stepStart = computed(() =>
  mode.value === 'step' ? props.value.split('/')[0] : String(start.value),
)
const interval = computed(() =>
  mode.value === 'step' ? values.value.at(-1)! : Math.min(5, stepMax.value),
)
const selected = computed(() => (mode.value === 'list' ? values.value : [start.value]))

function toggle(n: number) {
  const set = new Set(selected.value)
  if (set.has(n)) set.delete(n)
  else set.add(n)
  if (set.size) emit('change', [...set].sort((a, b) => a - b).join(','))
}

const choices = computed(() => {
  const list: { id: string; label: string; value: string }[] = []
  const add = (id: string, label: string, value = id) => list.push({ id, label, value })
  if (props.field === 'year') add('', t('省略年份', 'Omit year'))
  add('*', props.field === 'week' ? t('每天', 'Every day') : t('每' + unit.value, 'Every ' + unit.value))
  if (props.field === 'day' || props.field === 'week') add('?', t('不指定', 'Unspecified'))
  add('range', t('指定范围', 'Range'), rangeStart.value + '-' + rangeEnd.value)
  add('step', t('循环间隔', 'Interval'), stepStart.value + '/' + interval.value)
  add('list', t('指定时间', 'Specific values'), selected.value.join(','))
  if (props.field === 'day') {
    add('L', t('每月最后一天', 'Last day of the month'))
    add('LW', t('每月最后一个工作日', 'Last weekday of the month'))
    add('near', t('最近工作日', 'Nearest weekday'), '1W')
  }
  if (props.field === 'week') {
    add('nth', t('指定第几个', 'Nth weekday'), '2#1')
    add('last', t('每月最后一个', 'Last occurrence'), '6L')
    if (mode.value === 'L') add('L', t('每周六', 'Every Saturday'))
  }
  if (mode.value === 'custom') add('custom', t('组合规则', 'Custom rule'), props.value)
  return list
})
</script>
<template>
  <div class="rules">
    <div v-for="choice in choices" :key="choice.id" class="rule" :class="{ chosen: mode === choice.id }">
      <label>
        <input
          type="radio"
          :value="choice.id"
          :checked="mode === choice.id"
          @change="emit('change', choice.value)"
        />
        {{ choice.label }}
      </label>
      <div v-if="choice.id === '*'" class="explain">
        {{ t('允许的取值', 'Allowed values') }} {{ limits.min }}–{{ limits.max }}
        <template v-if="field === 'week'"> ({{ t('周日到周六', 'Sun to Sat') }})</template>
      </div>
      <div v-if="choice.id === 'range'" class="params">
        {{ t('从', 'From') }}
        <NumberControl
          :label="t('范围起点', 'Range start')"
          :value="rangeStart"
          :min="limits.min"
          :max="limits.max"
          :names="names"
          @change="emit('change', $event + '-' + Math.max($event, rangeEnd))"
        />
        {{ t('至', 'to') }}
        <NumberControl
          :label="t('范围终点', 'Range end')"
          :value="rangeEnd"
          :min="rangeStart"
          :max="limits.max"
          :names="names"
          @change="emit('change', rangeStart + '-' + $event)"
        />
        {{ names || en ? '' : unit }}
      </div>
      <div v-if="choice.id === 'step'" class="params">
        {{ t('从', 'From') }}
        <NumberControl
          :label="t('间隔起点', 'Interval start')"
          :value="stepStart === '*' ? limits.min : Number(stepStart)"
          :min="limits.min"
          :max="limits.max"
          :names="names"
          @change="emit('change', $event + '/' + interval)"
        />
        {{ t('开始，每', 'every') }}
        <NumberControl
          :label="t('间隔步长', 'Step')"
          :value="interval"
          :min="1"
          :max="stepMax"
          @change="emit('change', stepStart + '/' + $event)"
        />
        {{ t((names ? '天' : unit) + '执行一次', (names ? 'day' : unit) + (interval === 1 ? '' : 's')) }}
      </div>
      <div v-if="choice.id === 'list' && mode !== 'list'" class="explain">
        {{ t('可选择多个值', 'Select one or more values') }}
      </div>
      <div
        v-if="mode === 'list' && choice.id === mode"
        class="values"
        :class="{ wide: names || field === 'year' }"
      >
        <button
          v-for="n in numbers"
          :key="n"
          type="button"
          :aria-pressed="selected.includes(n)"
          :disabled="selected.length === 1 && selected[0] === n"
          @click="toggle(n)"
        >
          {{ names?.[n - 1] ?? n }}
        </button>
      </div>
      <template v-if="choice.id === mode">
        <div v-if="mode === 'near'" class="params">
          {{ t('每月', 'Day') }}
          <NumberControl
            :label="t('日期', 'Day')"
            :min="1"
            :max="31"
            :value="values[0]"
            @change="emit('change', $event + 'W')"
          />
          {{ t('日附近', 'of the month') }}
        </div>
        <div v-if="mode === 'nth' || mode === 'last'" class="params">
          <template v-if="mode === 'nth'">
            {{ t('第', 'Occurrence') }}
            <NumberControl
              :label="t('次数', 'Occurrence')"
              :min="1"
              :max="5"
              :value="values[1]"
              @change="emit('change', values[0] + '#' + $event)"
            />
            {{ t('个', 'of') }}
          </template>
          <NumberControl
            :label="t('星期', 'Weekday')"
            :min="1"
            :max="7"
            :value="values[0]"
            :names="names"
            @change="emit('change', $event + (mode === 'last' ? 'L' : '#' + values[1]))"
          />
        </div>
        <code v-if="mode === 'custom'">{{ value }}</code>
      </template>
    </div>
  </div>
</template>
<style scoped>
.rules {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 6px;
  font-size: 14px;
}
.rule {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 18px;
  min-height: 54px;
  padding: 9px 13px;
  border-radius: 9px;
  border: 1px solid transparent;
}
.rule.chosen {
  background: var(--vc-tint);
  border-color: var(--vc-highlight);
}
.rule label {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  font-weight: 500;
  cursor: pointer;
  min-width: 105px;
  align-self: stretch;
}
.rule input {
  margin: 0;
  width: 16px;
  height: 16px;
  appearance: none;
  border: 1.5px solid var(--vc-ring);
  border-radius: 50%;
  cursor: pointer;
  background: var(--vc-paper);
}
.rule input:checked {
  border: 5px solid var(--vc-accent);
  background: #fff;
}
.chosen label {
  color: var(--vc-strong);
}
.explain {
  color: var(--vc-muted);
  font-size: 13px;
}
.params {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
}
.values {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(40px, 1fr));
  width: 100%;
  gap: 5px;
  max-height: 200px;
  overflow-y: auto;
  padding: 2px;
}
.values.wide {
  grid-template-columns: repeat(auto-fit, minmax(57px, 1fr));
}
.values button {
  background: var(--vc-paper);
  color: inherit;
  border: 1px solid var(--vc-line);
  border-radius: 5px;
  padding: 5px 2px;
  font: inherit;
}
.values button[aria-pressed='true'] {
  background: var(--vc-accent);
  color: white;
  border-color: var(--vc-accent);
}
.values button:hover {
  border-color: var(--vc-accent);
}
.rule code {
  overflow-wrap: anywhere;
}
@container vc (max-width: 635px) {
  .rule {
    gap: 8px 12px;
    padding: 9px;
  }
  .rule label {
    min-width: 92px;
  }
  .params {
    font-size: 13px;
    gap: 6px;
  }
}
</style>
