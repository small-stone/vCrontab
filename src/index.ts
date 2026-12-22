import type { App, ComponentOptionsMixin, ComputedOptions, DefineComponent, MethodOptions } from 'vue'
import type { EditorProps, EditorEvents } from './types'
import Editor from './components/VCrontab.vue'

export { parseCron, formatCron, nextRuns, type Field, type CronFields, type CronLocale } from './cron'
export type { EditorProps, EditorEvents } from './types'

// Keep declarations compatible with Vue 3.3, independent of the compiler's internal generics.
type Listeners = { [K in keyof EditorEvents]: (...args: EditorEvents[K]) => void }
type Component = DefineComponent<
  EditorProps,
  {},
  {},
  ComputedOptions,
  MethodOptions,
  ComponentOptionsMixin,
  ComponentOptionsMixin,
  Listeners
>

export const VCrontab = Object.assign(Editor, {
  install(app: App) {
    app.component('VCrontab', Editor)
    app.component('vcrontab', Editor)
  },
}) as Component & { install(app: App): void }

export default VCrontab
