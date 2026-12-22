# vCrontab

[![npm 版本](https://img.shields.io/npm/v/vcrontab)](https://www.npmjs.com/package/vcrontab) [![npm 月下载量](https://img.shields.io/npm/dm/vcrontab)](https://api.npmjs.org/downloads/point/last-month/vcrontab)

**简体中文** · [English](README.en.md)

Vue 3 的 Cron 表达式编辑器。可以按字段设置执行规则，也可以粘贴已有表达式继续编辑，实时预览接下来的 5 次执行时间。支持中文和英文界面，内置 TypeScript 类型，无需安装 UI 组件库。

[在线生成器](https://small-stone.github.io/vCrontab/dist/) · [示例库](https://small-stone.github.io/vCrontab/dist/examples/) · [接入指南](docs/guide.md) · [组件与函数 API](docs/api.md) · [Cron 语法](docs/syntax.md) · [从 0.x 迁移](docs/migration.md)

[![vCrontab 生成器界面，配置每 15 分钟执行一次，并预览接下来的 5 次执行时间](assets/vcrontab.png)](https://small-stone.github.io/vCrontab/dist/)

## 在 Vue 中使用

需要 Vue 3.3 或更高的 3.x 版本。在已有的 Vue 项目中安装组件，并引入一次样式。

```bash
npm install vcrontab@1
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import VCrontab from 'vcrontab'
import 'vcrontab/style.css'

const cron = ref('0 30 9 ? * MON-FRI')
</script>

<template>
  <VCrontab v-model="cron" :show-actions="false" />
  <p>当前表达式 <code>{{ cron }}</code></p>
</template>
```

上例在周一到周五的 09:30 触发。`v-model` 会同步每次有效修改。如需点击确定后才保存，请改用 [弹窗示例](docs/guide.md)。

## 属性与事件

所有属性均可选。没有提供表达式时，初始值为 `* * * * * ?`，表示每秒执行一次。点击「重置」也会恢复这个值。

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `modelValue` | `string` | 配合 `v-model` 实时同步表达式，优先于 `expression` |
| `expression` | `string` | 传入已有表达式，配合 `@fill` 在确认时保存 |
| `locale` | `'zh-CN'` 或 `'en'` | 默认中文，设置 `locale="en"` 切换到英文界面和报错提示 |
| `hideComponent` | `readonly Field[]` | 隐藏字段的编辑入口和分项值，保留完整表达式，默认显示全部字段 |
| `showPreview` | `boolean` | 显示接下来最多 5 次执行时间，默认为 `true` |
| `showActions` | `boolean` | 显示「确定」和「取消」按钮，默认为 `true` |

可用字段为 `second`、`min`、`hour`、`day`、`month`、`week`、`year`。例如，隐藏月份用 `:hide-component="['month']"`。

| 事件 | 参数 | 触发时机 |
| --- | --- | --- |
| `update:modelValue` | `string` | 用户通过控件修改规则，或应用有效的手写表达式 |
| `fill` | `string` | 点击「确定」时返回完整表达式 |
| `hide` | 无 | 触发 `fill` 后，或点击「取消」时 |

## 只计算执行时间

```ts
import { nextRuns } from 'vcrontab'

const start = new Date(2030, 0, 1, 8, 0, 0)
const dates = nextRuns('0 0 9 L * ?', start, 3)
console.log(dates.map(date => date.toLocaleString()))
```

结果是本地时间 2030 年 1 月 31 日、2 月 28 日、3 月 31 日的 09:00。预览使用本地时区，支持 1970 至 2199 年。组件只生成表达式和预览时间，任务仍需交给调度器执行。

`nextRuns(expression, from, count, locale)` 返回严格晚于 `from` 的 `Date` 数组。起点默认为当前时间，默认返回 5 条，可请求 0 至 1000 条。没有后续执行时间时返回空数组。请核对运行环境和调度器的时区是否一致。

`parseCron(expression)` 解析并校验表达式，无效输入会抛出错误。`formatCron(fields)` 按顺序拼接字段，省略空的年份，不做校验。

## 表达式约定

使用 Quartz 风格的 6 或 7 个字段，顺序为 `秒 分 时 日 月 周 [年]`。秒和分为 0–59，时为 0–23，日为 1–31，月为 1–12。星期从周日（`1`）到周六（`7`）。支持 `JAN` 至 `DEC` 和 `SUN` 至 `SAT`。日和周通常一项写规则，另一项写 `?`。不接受 Unix 的五字段表达式。

| 需求 | 表达式 |
| --- | --- |
| 每 15 分钟 | `0 */15 * * * ?` |
| 每天 08:00 和 18:00 | `0 0 8,18 * * ?` |
| 每月第二个周五 17:30 | `0 30 17 ? * 6#2` |
| 每月最后一个工作日 18:00 | `0 0 18 LW * ?` |

## AI 参考

[项目速览](llms.txt) 包含选型建议、使用限制和最小接入示例。[仓库开发指南](AGENTS.md) 介绍源码结构、构建和测试命令。

## 本地开发

建议使用 Node.js 22.12+ 和 npm。在仓库根目录执行以下命令，打开终端显示的本地地址即可使用生成器和浏览文档。

```bash
npm ci
npm run dev
```

| 命令 | 用途 |
| --- | --- |
| `npm test` | 运行自动化测试 |
| `npm run test:site` | 构建展示站，检查静态页面和站点地图，并在本机 Chrome 中验证交互和布局 |
| `npm run test:seo` | 检查已构建的 12 个中英文页面、元数据和站内链接 |
| `npm run typecheck` | 检查 TypeScript 与 Vue 模板类型 |
| `npm run lib` | 构建组件库到 `lib/` |
| `npm run build:site` | 构建展示站与文档到 `dist/` |
| `npm run build` | 构建组件库和网站 |
| `npm run preview` | 在本地预览构建后的网站 |

仓库使用 GitHub Pages 从默认分支提供静态站点。修改组件、示例或文档后，请运行 `npm run build:site`，连同更新后的 `dist/` 一起提交，保持线上页面与源码同步。构建会预渲染中英文页面，并生成 [站点地图](https://small-stone.github.io/vCrontab/dist/sitemap.xml)。

## 许可证

[MIT](LICENSE)
