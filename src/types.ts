import type { Field, CronLocale } from './cron'

export interface EditorProps {
  modelValue?: string
  expression?: string
  locale?: CronLocale
  hideComponent?: readonly (Field | 'mouth')[]
  showActions?: boolean
  showPreview?: boolean
}

export type EditorEvents = {
  'update:modelValue': [value: string]
  fill: [value: string]
  hide: []
}
