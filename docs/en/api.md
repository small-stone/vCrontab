# Component and function API

**English** · [简体中文](../api.md)

The default export and the named export `VCrontab` both refer to the same component. Import the stylesheet separately when using the editor. You can skip the stylesheet if you only need to parse expressions, format fields, or calculate run times.

```ts
import { VCrontab, parseCron, formatCron, nextRuns } from 'vcrontab'
import type { Field, CronFields, CronLocale } from 'vcrontab'
import 'vcrontab/style.css'
```

## Props

All props are optional. If you omit the expression, the editor starts at `* * * * * ?` (every second). **Reset** restores this default.

| Prop | Type | Behavior |
| --- | --- | --- |
| `modelValue` | `string` | Keeps the expression in sync through `v-model`. Takes precedence over `expression`. |
| `expression` | `string` | Supplies the expression when `modelValue` is absent. Use this to save changes only on confirmation. |
| `locale` | `'zh-CN'` or `'en'` | Sets the language of the interface and validation messages. Defaults to `'zh-CN'`. |
| `hideComponent` | `readonly Field[]` | Hides the selected field controls and their displayed values while preserving the full expression. Defaults to `[]`. |
| `showPreview` | `boolean` | Shows up to five upcoming runs. Defaults to `true`. |
| `showActions` | `boolean` | Shows the **Confirm** and **Cancel** buttons. Defaults to `true`. |

In templates, you can use kebab-case prop names, as in `:show-preview="false"`. Keep the leading `:` to pass a Boolean. Without it, Vue passes a string.

## Events

| Event | Payload | When it fires |
| --- | --- | --- |
| `update:modelValue` | `string` | The user makes a valid change or applies an edited expression. Vue uses this event to update `v-model`. |
| `fill` | `string` | The user clicks **Confirm**. The payload contains the full expression. |
| `hide` | None | The user clicks **Cancel**, or the editor has just emitted `fill`. The parent can close the dialog in response. |

With `v-model`, the parent already has the latest changes when the user clicks **Cancel**. To discard unsaved edits on cancellation, follow the [dialog example](guide.md).

## Field types

```ts
type Field = 'second' | 'min' | 'hour' | 'day' | 'month' | 'week' | 'year'
type CronFields = Record<Field, string>
type CronLocale = 'zh-CN' | 'en'
```

Each field holds a string. In a six-field expression, `year` is `''`. In a seven-field expression, `*` in the year field means every year. The `hideComponent` prop uses the same field names. For example, use `month` for the month field.

## parseCron

```ts
function parseCron(expression: string, locale?: CronLocale): CronFields
```

Parses six or seven fields and checks numeric ranges, operators, and the combination of day-of-month and day-of-week rules. It accepts extra whitespace between fields and converts English month and weekday abbreviations to numbers. Invalid input throws an `Error`. The second argument selects the language of error messages and defaults to `'zh-CN'`.

```ts
import { parseCron } from 'vcrontab'

const fields = parseCron('0 30 8 ? JAN,MAR MON-FRI', 'en')
// fields.month === '1,3'
// fields.week === '2-6'
// fields.year === ''
```

## formatCron

```ts
function formatCron(fields: CronFields): string
```

Joins the fields in cron order and omits an empty year. This function skips validation. When working with external input, use `parseCron` to validate the result.

```ts
import { formatCron, parseCron } from 'vcrontab'

const fields = parseCron('0 30 8 ? * MON-FRI', 'en')
const updated = formatCron({ ...fields, hour: '9', year: '2030' })
// 0 30 9 ? * 2-6 2030
```

## nextRuns

```ts
function nextRuns(
  expression: string,
  from?: Date,
  count?: number,
  locale?: CronLocale
): Date[]
```

Calculates run times in the local time zone of the browser or server. The result is an array of `Date` objects in chronological order. Every run is strictly later than `from`, which defaults to the current time. The default `count` is `5`, and you can pass any integer from `0` to `1000`. The `locale` argument only affects error messages and defaults to `'zh-CN'`.

```ts
import { nextRuns } from 'vcrontab'

const from = new Date(2030, 0, 1, 9, 0, 0)
const runs = nextRuns('0 */15 * * * ?', from, 3, 'en')
console.log(runs.map(date => date.getMinutes())) // [15, 30, 45]
```

Invalid expressions or arguments throw an error. A valid schedule can yield fewer runs than requested. If the specified year has passed or the date never occurs, the result is an empty array.

```ts
import { nextRuns } from 'vcrontab'

function preview(expression: string) {
  try {
    const [first] = nextRuns(expression, new Date(), 1, 'en')
    return first ? first.toLocaleString('en') : 'No upcoming runs'
  } catch (error) {
    return error instanceof Error ? error.message : 'Check the expression'
  }
}
```

A browser and a server in different time zones may show different previews. Before deploying, check your scheduler’s time zone and [cron syntax](syntax.md).
