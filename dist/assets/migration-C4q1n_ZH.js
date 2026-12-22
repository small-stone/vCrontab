var e=`# Migrating from 0.x to 1.x

**English** · [简体中文](../migration.md)

vCrontab 1.x requires Vue 3.3 or later in the Vue 3 series. Migrate your app to Vue 3 before upgrading the component. If your dialog already uses \`expression\`, \`fill\`, and \`hide\`, you can keep those bindings.

## Update dependencies and styles

\`\`\`bash
npm install vcrontab@1
\`\`\`

Import \`vcrontab/style.css\` in your app entry point or the page that uses the editor. vCrontab no longer depends on Element UI. If other pages still use Element UI, review their migration requirements separately.

## Update component registration

Replace \`Vue.use(vcrontab)\` with a call to \`use\` on your Vue 3 app instance.

\`\`\`ts
import { createApp } from 'vue'
import VCrontab from 'vcrontab'
import 'vcrontab/style.css'
import App from './App.vue'

const app = createApp(App)
app.use(VCrontab)
app.mount('#app')
\`\`\`

Global registration still supports the lowercase \`<vcrontab />\` tag. In a component with \`<script setup>\`, you can import \`VCrontab\` directly and skip global registration. Use \`<VCrontab locale="en" />\` for English controls and validation messages.

## Choose when to save changes

| Existing workflow | In 1.x |
| --- | --- |
| Pass \`expression\` when the dialog opens and save on confirmation | Keep \`:expression\` and \`@fill\`. Close the dialog with \`@hide\`. |
| Update the parent form as the user edits | Bind \`v-model\` and optionally hide the action buttons with \`:show-actions="false"\`. |
| Hide the month field with \`hideComponent\` | Use \`:hide-component="['month']"\`. |
| Hide the next run times | Set \`:show-preview="false"\`. |

The old example used \`:visible.sync\` on the dialog component. In Vue 3, follow your dialog library’s API for controlling visibility or use the [native dialog example](guide.md).

## Check saved schedules

Compare a few real schedules with your scheduler’s output, especially those using weekdays, years, month boundaries, or the nearest weekday. A successful parse confirms that the fields are valid. Check the actual run times against the intended schedule.

- Weekday numbers run from Sunday (\`1\`) through Saturday (\`7\`). Use \`2-6\` or \`MON-FRI\` for Monday through Friday. An earlier interface labeled \`1\` as Monday, so verify saved values against your scheduler.
- In \`d#n\`, the weekday comes first and the occurrence comes second. For example, \`6#2\` means the second Friday of each month.
- Hours range from 0 to 23. Days of the month and months start at 1. Older versions could produce hours above 23 or a day or month of \`0\`. Correct those records according to the original schedule.
- Hidden fields remain in the full expression. If your backend accepts only five fields, check how to convert seconds, years, and weekdays before passing it a schedule.
- The editor keeps the two day fields in sync. Changing the weekday preserves the year. Editing the year preserves the month, day, and time.

## Check multiple schedules at once

Start with a read-only preview. The following example reports syntax errors, identifies schedules with no future runs, and lists upcoming times for the remaining schedules.

\`\`\`ts
import { nextRuns } from 'vcrontab'

const saved = ['0 0 9 ? * 2-6', '0 0 25 * * ?', '0 0 8 31 2 ?']
const from = new Date()

for (const expression of saved) {
  try {
    const runs = nextRuns(expression, from, 3, 'en')
    console.log(expression, runs.length
      ? runs.map(date => date.toLocaleString('en-GB'))
      : 'No upcoming runs')
  } catch (error) {
    console.warn(expression, error instanceof Error ? error.message : error)
  }
}
\`\`\`

The preview uses the local time zone. Run the check in the same time zone as your scheduler. See [Cron syntax](syntax.md) for the field rules.
`;export{e as default};