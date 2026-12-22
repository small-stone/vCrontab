var e=`# 快速开始

**简体中文** · [English](en/guide.md)

vCrontab 支持两种常见用法。表单里用 \`v-model\` 实时同步，弹窗里用 \`@fill\` 在用户确认后保存。两种方式都能把已有表达式还原到编辑器中。

## 安装

在 Vue 3.3 及以上的 3.x 项目中安装组件。组件自带样式，不依赖 Element UI。

\`\`\`bash
npm install vcrontab@1
\`\`\`

## 在表单中实时编辑

把下面的代码放入一个 Vue 单文件组件。初始规则为每小时的第 0、15、30 和 45 分钟各执行一次，每次都在第 0 秒触发。

\`\`\`vue
<script setup lang="ts">
import { ref } from 'vue'
import VCrontab from 'vcrontab'
import 'vcrontab/style.css'

const cron = ref('0 */15 * * * ?')
<\/script>

<template>
  <VCrontab v-model="cron" :show-actions="false" />
  <p>当前表达式 <code>{{ cron }}</code></p>
</template>
\`\`\`

每次有效修改都会更新 \`cron\`。给它赋新值，例如 \`cron.value = '0 0 9 ? * 2-6'\`，编辑器和预览会一起切换到周一至周五上午 9 点。

## 在弹窗中确认后保存

用 \`expression\` 传入已保存的值，把保存操作放在 \`@fill\` 里。点击确定会先触发 \`fill\` 再触发 \`hide\`，点击取消只触发 \`hide\`。

\`\`\`vue
<script setup lang="ts">
import { nextTick, ref } from 'vue'
import VCrontab from 'vcrontab'
import 'vcrontab/style.css'

const saved = ref('0 0 9 ? * 2-6')
const dialog = ref<HTMLDialogElement | null>(null)
const editing = ref(false)

async function openEditor() {
  editing.value = true
  await nextTick()
  dialog.value?.showModal()
}

function closeEditor() {
  dialog.value?.close()
}
<\/script>

<template>
  <button type="button" @click="openEditor">编辑计划</button>
  <code>{{ saved }}</code>
  <dialog ref="dialog" @close="editing = false">
    <VCrontab
      v-if="editing"
      :expression="saved"
      @fill="saved = $event"
      @hide="closeEditor"
    />
  </dialog>
</template>

<style scoped>
dialog {
  width: min(900px, 90vw);
  padding: 0;
  border: 0;
  border-radius: 16px;
}
</style>
\`\`\`

弹窗关闭时，\`v-if\` 会卸载编辑器，丢弃未保存的修改。再次打开时会读取最新的 \`saved\`。在这个场景下，直接把 \`saved\` 绑定到 \`v-model\` 会让修改在确认前就生效。

## 精简编辑界面

下面的配置隐藏秒和年两个字段，同时关闭时间预览。初始表达式的秒为 \`0\`，适合只需按分钟设置的表单。

\`\`\`vue
<script setup lang="ts">
import { ref } from 'vue'
import VCrontab from 'vcrontab'
import 'vcrontab/style.css'

const cron = ref('0 0 8 * * ?')
<\/script>

<template>
  <VCrontab
    v-model="cron"
    :hide-component="['second', 'year']"
    :show-preview="false"
    :show-actions="false"
  />
</template>
\`\`\`

隐藏字段只改变界面，完整表达式仍按原来的字段顺序输出。如果业务要求某个字段必须固定，请在保存时用 [parseCron](api.md) 检查它的值。

## 切换界面语言

界面默认使用简体中文。设置 \`locale="en"\` 会把字段名称、按钮和错误提示切换成英文。语言不影响时区或星期编号。

\`\`\`vue
<script setup lang="ts">
import { ref } from 'vue'
import VCrontab from 'vcrontab'
import 'vcrontab/style.css'

const cron = ref('0 0 8 * * ?')
const locale = ref<'zh-CN' | 'en'>('zh-CN')
<\/script>

<template>
  <select v-model="locale" aria-label="编辑器语言">
    <option value="zh-CN">简体中文</option>
    <option value="en">English</option>
  </select>
  <VCrontab v-model="cron" :locale="locale" :show-actions="false" />
</template>
\`\`\`

## 全局注册

多个页面共用编辑器时，可以在应用入口注册，并在入口统一加载样式。

\`\`\`ts
import { createApp } from 'vue'
import VCrontab from 'vcrontab'
import 'vcrontab/style.css'
import App from './App.vue'

createApp(App).use(VCrontab).mount('#app')
\`\`\`

注册后可以直接在模板中使用 \`<VCrontab />\`。更多选项见 [组件与函数 API](api.md)，表达式写法见 [Cron 语法](syntax.md)。
`;export{e as default};