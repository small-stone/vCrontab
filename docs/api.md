# 组件与函数 API

**简体中文** · [English](en/api.md)

默认导出和具名导出 `VCrontab` 指向同一个组件。使用组件时需单独加载样式。只调用解析、格式化或预览函数时可以省略样式。

```ts
import { VCrontab, parseCron, formatCron, nextRuns } from 'vcrontab'
import type { Field, CronFields } from 'vcrontab'
import 'vcrontab/style.css'
```

## 组件属性

所有属性均可选。未传入表达式时，初始值为 `* * * * * ?`，表示每秒一次。重置也会回到这个值。

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `modelValue` | `string` | 配合 `v-model` 实时同步表达式，优先于 `expression` |
| `expression` | `string` | 在未传入 `modelValue` 时提供表达式，适合确认后保存 |
| `locale` | `'zh-CN'` 或 `'en'` | 默认 `'zh-CN'`。控制界面和校验提示的语言 |
| `hideComponent` | 字段名数组 | 默认 `[]`。隐藏指定的编辑项和对应的字段展示，保留完整表达式 |
| `showPreview` | `boolean` | 默认 `true`。显示接下来最多 5 次执行时间 |
| `showActions` | `boolean` | 默认 `true`。显示操作按钮 |

在模板中可使用短横线形式，例如 `:show-preview="false"`。不要省略前面的 `:`，否则传入的会是字符串。

## 组件事件

| 事件 | 参数 | 触发时机 |
| --- | --- | --- |
| `update:modelValue` | `string` | 有效编辑产生新表达式时，由 `v-model` 接收 |
| `fill` | `string` | 点击确定，返回完整表达式 |
| `hide` | 无 | 点击取消，或确定并触发 `fill` 后，由父组件处理关闭 |

使用 `v-model` 时，编辑结果已经同步到父组件。如果要在取消时丢弃修改，参见 [弹窗示例](guide.md)。

## 字段类型

```ts
type Field = 'second' | 'min' | 'hour' | 'day' | 'month' | 'week' | 'year'
type CronFields = Record<Field, string>
type CronLocale = 'zh-CN' | 'en'
```

每个字段都用字符串表示。六字段表达式的 `year` 为 `''`，七字段表达式中的 `*` 表示每年。`hideComponent` 使用相同的字段名，月份字段为 `month`。

## parseCron

```ts
function parseCron(expression: string, locale?: CronLocale): CronFields
```

解析 6 或 7 个字段，校验数字范围、操作符和日周组合。允许字段间有多余空白，月份和星期的英文缩写会转为数字。格式错误会抛出 `Error`。第二个参数控制错误信息的语言，默认为 `'zh-CN'`。

```ts
import { parseCron } from 'vcrontab'

const fields = parseCron('0 30 8 ? JAN,MAR MON-FRI')
// fields.month === '1,3'
// fields.week === '2-6'
// fields.year === ''
```

## formatCron

```ts
function formatCron(fields: CronFields): string
```

按固定顺序拼接字段，省略空的年份。该函数只负责拼接，处理外部输入时请用 `parseCron` 验证结果。

```ts
import { formatCron, parseCron } from 'vcrontab'

const fields = parseCron('0 30 8 ? * MON-FRI')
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

按运行环境的本地时区计算，返回按时间先后排列的 `Date` 数组。`from` 默认为当前时间，结果严格晚于它。`count` 默认为 `5`，可传入 `0` 到 `1000` 的整数。`locale` 只控制错误信息的语言，默认为 `'zh-CN'`。

```ts
import { nextRuns } from 'vcrontab'

const from = new Date(2030, 0, 1, 9, 0, 0)
const runs = nextRuns('0 */15 * * * ?', from, 3)
console.log(runs.map(date => date.getMinutes())) // [15, 30, 45]
```

表达式或参数无效会抛出错误。合法规则也可能返回少于请求数量的结果。例如，指定年份已过去或日期永远不会出现时，结果是空数组。

```ts
import { nextRuns } from 'vcrontab'

function preview(expression: string) {
  try {
    const [first] = nextRuns(expression, new Date(), 1)
    return first ? first.toLocaleString() : '没有后续执行时间'
  } catch (error) {
    return error instanceof Error ? error.message : '请检查表达式'
  }
}
```

浏览器与服务器的时区不同，预览时间也可能不同。上线前请核对目标调度器的时区和 [表达式规则](syntax.md)。
