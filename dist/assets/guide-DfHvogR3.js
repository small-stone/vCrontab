var e=`# Getting started

**English** · [简体中文](../guide.md)

Use \`v-model\` to keep a form in sync as the user edits a schedule. In a dialog, use \`@fill\` to save changes only after confirmation. Both approaches let you load an existing cron expression into the editor.

## Install

Install vCrontab in a Vue 3 project running version 3.3 or later. The component comes with its own stylesheet and works without Element UI.

\`\`\`bash
npm install vcrontab@1
\`\`\`

## Edit a schedule in a form

Paste this example into a Vue single-file component. The initial schedule runs every hour at minutes 0, 15, 30, and 45, each time at second 0.

\`\`\`vue
<script setup lang="ts">
import { ref } from 'vue'
import VCrontab from 'vcrontab'
import 'vcrontab/style.css'

const cron = ref('0 */15 * * * ?')
<\/script>

<template>
  <VCrontab v-model="cron" locale="en" :show-actions="false" />
  <p>Current expression <code>{{ cron }}</code></p>
</template>
\`\`\`

Each valid change updates \`cron\`. You can also assign a new value in your script. For example, setting \`cron.value = '0 0 9 ? * 2-6'\` updates both the editor and the preview to show a schedule that runs at 09:00 Monday through Friday.

## Save on confirmation in a dialog

Pass the saved expression to the \`expression\` prop and handle the save in \`@fill\`. Clicking **Confirm** emits \`fill\` followed by \`hide\`. Clicking **Cancel** emits only \`hide\`.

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
  <button type="button" @click="openEditor">Edit schedule</button>
  <code>{{ saved }}</code>
  <dialog ref="dialog" @close="editing = false">
    <VCrontab
      v-if="editing"
      locale="en"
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

When the dialog closes, \`v-if\` unmounts the editor and discards unsaved edits. The next time the dialog opens, the editor reads the latest \`saved\` value. Binding \`saved\` directly with \`v-model\` would update it before the user confirms.

## Simplify the editor

This example hides the seconds and year controls and turns off the preview. The initial expression sets seconds to \`0\`, a useful starting point for forms that only need minute-level precision.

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
    locale="en"
    :hide-component="['second', 'year']"
    :show-preview="false"
    :show-actions="false"
  />
</template>
\`\`\`

Hiding fields only changes the interface. The editor still returns the full expression in the original field order. If a field must have a specific value, check it with [parseCron](api.md) before saving.

## Switch languages

The interface defaults to Simplified Chinese. Set \`locale="en"\` to display field names, buttons, and error messages in English. Changing the language leaves the time zone and weekday numbering unchanged.

\`\`\`vue
<script setup lang="ts">
import { ref } from 'vue'
import VCrontab from 'vcrontab'
import 'vcrontab/style.css'

const cron = ref('0 0 8 * * ?')
const locale = ref<'zh-CN' | 'en'>('en')
<\/script>

<template>
  <select v-model="locale" aria-label="Editor language">
    <option value="en">English</option>
    <option value="zh-CN">简体中文</option>
  </select>
  <VCrontab v-model="cron" :locale="locale" :show-actions="false" />
</template>
\`\`\`

## Register globally

If several pages use the editor, register it and load the stylesheet once in your application entry point.

\`\`\`ts
import { createApp } from 'vue'
import VCrontab from 'vcrontab'
import 'vcrontab/style.css'
import App from './App.vue'

createApp(App).use(VCrontab).mount('#app')
\`\`\`

You can now use \`<VCrontab locale="en" />\` directly in your templates. See the [component and function API](api.md) for more options and [cron syntax](syntax.md) for help writing expressions.
`;export{e as default};