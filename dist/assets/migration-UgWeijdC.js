var e=`# 从 0.x 迁移到 1.x

**简体中文** · [English](en/migration.md)

1.x 面向 Vue 3.3 及以上的 3.x 项目。升级前先确认宿主应用已经迁移到 Vue 3。原来使用 \`expression\`、\`fill\` 和 \`hide\` 的弹窗可以继续沿用这些接口。

## 更新依赖和样式

\`\`\`bash
npm install vcrontab@1
\`\`\`

在应用入口或使用组件的页面中加载 \`vcrontab/style.css\`。新版不依赖 Element UI。如果应用的其他页面仍在使用 UI 库，请单独检查这些页面的迁移需求。

## 更新注册方式

原入口中的 \`Vue.use(vcrontab)\` 改为在 Vue 3 应用实例上调用 \`use\`。

\`\`\`ts
import { createApp } from 'vue'
import VCrontab from 'vcrontab'
import 'vcrontab/style.css'
import App from './App.vue'

const app = createApp(App)
app.use(VCrontab)
app.mount('#app')
\`\`\`

全局注册保留了小写的 \`<vcrontab />\`。使用 \`<script setup>\` 的页面也可以直接导入 \`VCrontab\`，省去全局注册。

## 选择保存时机

| 原来的做法 | 升级后 |
| --- | --- |
| 弹窗打开时传 \`expression\`，点击确定后回填 | 继续用 \`:expression\` 和 \`@fill\`，用 \`@hide\` 关闭弹窗 |
| 编辑时希望外部表单同步更新 | 用 \`v-model\`，按需设置 \`:show-actions="false"\` |
| 用 \`hideComponent\` 隐藏月份 | 使用 \`:hide-component="['month']"\` |
| 需要隐藏时间预览 | 设置 \`:show-preview="false"\` |

旧示例中的 \`:visible.sync\` 属于弹窗组件。Vue 3 下可按所用弹窗的 API 绑定可见状态，或直接参考 [原生弹窗示例](guide.md)。

## 检查已保存的规则

建议先拿几条真实计划做对照，尤其是周、年、月末和最近工作日。解析通过只能说明字段合法，还需要确认具体时间符合业务预期。

- 星期采用 \`1\` 为周日、\`7\` 为周六的编号。周一到周五用 \`2-6\` 或 \`MON-FRI\`。旧界面曾把 \`1\` 标为周一，迁移时请对照实际调度器核实。
- \`d#n\` 的星期在前，序号在后。例如每月第二个周五写作 \`6#2\`。
- 小时为 0–23，日和月从 1 开始。旧版本可能生成了超出范围的小时，或把月、日写成了 \`0\`，这些记录需要按原意修正。
- 隐藏字段仍保留在完整表达式中。若后端只接受五字段，需先确认秒、年份和星期的转换规则。
- 日期和星期的选择会相互配合，切换星期不再清空年份。修改年份也会保留原来的月、日和时间。

## 批量核对示例

先只读预览旧记录。下面的代码会分别报告语法错误、没有后续执行时间的计划，以及可以核对的执行时间。

\`\`\`ts
import { nextRuns } from 'vcrontab'

const saved = ['0 0 9 ? * 2-6', '0 0 25 * * ?', '0 0 8 31 2 ?']
const from = new Date()

for (const expression of saved) {
  try {
    const runs = nextRuns(expression, from, 3)
    console.log(expression, runs.length
      ? runs.map(date => date.toLocaleString())
      : '没有后续执行时间')
  } catch (error) {
    console.warn(expression, error instanceof Error ? error.message : error)
  }
}
\`\`\`

预览使用本地时区。请在与目标调度器相同的时区下核对结果。字段规则详见 [Cron 语法](syntax.md)。
`;export{e as default};