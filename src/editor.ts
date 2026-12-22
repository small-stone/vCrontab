import type { EditorProps } from './types'
import { computed, shallowRef, watch } from 'vue'
import { fieldLimits, formatCron, parseCron, type Field, type CronFields } from './cron'

export const defaultCron = '* * * * * ?'
export const fieldOrder = Object.keys(fieldLimits) as Field[]
export const english = {
  second: 'Second',
  min: 'Minute',
  hour: 'Hour',
  day: 'Day',
  month: 'Month',
  week: 'Weekday',
  year: 'Year',
}
export const weekdays = {
  'zh-CN': ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
}

export function changeField(fields: CronFields, field: Field, value: string) {
  const next = { ...fields, [field]: value }
  if (field === 'day' || field === 'week') {
    const other = field === 'day' ? 'week' : 'day'
    if (value !== '?') next[other] = '?'
    else if (next[other] === '?') next[other] = '*'
  }
  return next
}

export function useEditor(props: EditorProps, update: (value: string) => void) {
  const external = computed(() => (props.modelValue ?? props.expression) || defaultCron)
  const current = shallowRef(external.value)
  const draft = shallowRef<string>()
  const selected = shallowRef<Field>('min')
  const visible = computed(() =>
    fieldOrder.filter(
      (field) =>
        !props.hideComponent?.includes(field) &&
        !(field === 'month' && props.hideComponent?.includes('mouth')),
    ),
  )
  const active = computed(() =>
    visible.value.includes(selected.value) ? selected.value : visible.value[0],
  )
  const parsed = computed(() => {
    try {
      return { fields: parseCron(draft.value ?? current.value, props.locale), error: '' }
    } catch (e) {
      return { fields: undefined, error: (e as Error).message }
    }
  })
  const expression = computed(() => (parsed.value.fields ? formatCron(parsed.value.fields) : ''))
  watch(
    () => props.modelValue ?? props.expression,
    () => {
      current.value = external.value
      draft.value = undefined
    },
  )

  function commit(value: string) {
    current.value = value
    draft.value = undefined
    update(value)
  }
  function apply() {
    if (expression.value) commit(expression.value)
  }
  function setField(value: string) {
    if (!parsed.value.fields || draft.value !== undefined || !active.value) return
    commit(formatCron(changeField(parsed.value.fields, active.value, value)))
  }
  function cancel() {
    draft.value = undefined
    current.value = external.value
  }
  return {
    parsed,
    draft,
    expression,
    visible,
    selected,
    active,
    apply,
    setField,
    cancel,
    edit: () => {
      draft.value = expression.value || current.value
    },
    reset: () => commit(defaultCron),
  }
}
