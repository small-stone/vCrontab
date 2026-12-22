# vCrontab

[![npm version](https://img.shields.io/npm/v/vcrontab)](https://www.npmjs.com/package/vcrontab) [![Monthly npm downloads](https://img.shields.io/npm/dm/vcrontab)](https://api.npmjs.org/downloads/point/last-month/vcrontab)

[简体中文](README.md) · **English**

Build a cron schedule one field at a time or paste an existing expression into this Vue 3 editor. Preview the next five runs as you edit. vCrontab includes English and Chinese interfaces, ships with TypeScript declarations, and works without a UI library.

[Live demo](https://small-stone.github.io/vCrontab/dist/en/) · [Example schedules](https://small-stone.github.io/vCrontab/dist/en/examples/) · [Getting started](docs/en/guide.md) · [Component and function API](docs/en/api.md) · [Cron syntax](docs/en/syntax.md) · [Migrating from 0.x](docs/en/migration.md)

[![The English vCrontab editor showing a schedule that runs every 15 minutes and the next five run times](assets/vcrontab-en.png)](https://small-stone.github.io/vCrontab/dist/en/)

## Use with Vue

Use Vue 3.3 or later in the 3.x series. Import the stylesheet once in your application.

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
  <VCrontab v-model="cron" locale="en" :show-actions="false" />
  <p>Current expression <code>{{ cron }}</code></p>
</template>
```

This schedule runs at 09:30 Monday through Friday. With `v-model`, the parent receives each valid change. To save only when the user clicks **Confirm**, pass the saved value through `:expression`, save the result in `@fill`, and close the dialog in `@hide`. See the [dialog example](docs/en/guide.md#save-on-confirmation-in-a-dialog).

## Props and events

All props are optional. If you omit the expression, the editor starts at `* * * * * ?` (every second). **Reset** always restores this default.

| Prop | Type | Behavior |
| --- | --- | --- |
| `modelValue` | `string` | Binds the expression through `v-model`. Takes precedence over `expression`. |
| `expression` | `string` | Supplies a saved expression for editing when `modelValue` is absent. |
| `locale` | `'zh-CN'` or `'en'` | Sets the interface and validation language. Defaults to `'zh-CN'`. |
| `hideComponent` | `readonly Field[]` | Hides field controls while preserving the full expression. All fields are visible by default. |
| `showPreview` | `boolean` | Shows up to five upcoming runs. Defaults to `true`. |
| `showActions` | `boolean` | Shows the **Confirm** and **Cancel** buttons. Defaults to `true`. |

The field names are `second`, `min`, `hour`, `day`, `month`, `week`, and `year`. For example, `:hide-component="['month']"` hides the month controls.

| Event | Payload | When it fires |
| --- | --- | --- |
| `update:modelValue` | `string` | The user makes a valid change or applies an edited expression. |
| `fill` | `string` | **Confirm** returns the full expression. |
| `hide` | None | After `fill` or when the user clicks **Cancel**. |

## Calculate run times without mounting the editor

```ts
import { nextRuns } from 'vcrontab'

const start = new Date(2030, 0, 1, 8, 0, 0)
const dates = nextRuns('0 0 9 L * ?', start, 3, 'en')
console.log(dates.map(date => date.toLocaleString()))
```

The example returns 09:00 local time on January 31, February 28, and March 31, 2030. vCrontab previews schedules. Your scheduler runs the jobs.

`nextRuns(expression, from, count, locale)` returns `Date` objects strictly after `from`, which defaults to the current time. The default count is 5. You can request 0 to 1,000 runs. A schedule with no future matches returns an empty array. Calculations use the local time zone of the browser or server, so check that it matches your scheduler’s time zone. The language setting only affects error messages.

Use `parseCron(expression, 'en')` to validate a string and get its field values. Invalid input throws an error. `formatCron(fields)` joins the fields in order and omits an empty year. It skips validation.

## Cron syntax

Use six or seven Quartz-style fields in this order.

```text
second minute hour day-of-month month day-of-week [year]
```

Seconds and minutes range from 0 to 59, hours from 0 to 23, days from 1 to 31, months from 1 to 12, and years from 1970 to 2199. Weekdays run from Sunday (`1`) through Saturday (`7`). You can also use `JAN` through `DEC` and `SUN` through `SAT`.

Set a rule for either the day of the month or the day of the week and put `?` in the other field. Five-field Unix cron expressions require conversion before use.

| Schedule | Expression |
| --- | --- |
| Every 15 minutes | `0 */15 * * * ?` |
| Daily at 08:00 and 18:00 | `0 0 8,18 * * ?` |
| Second Friday of each month at 17:30 | `0 30 17 ? * 6#2` |
| Last weekday of each month at 18:00 | `0 0 18 LW * ?` |

## AI resources

The [project overview](llms.txt) covers use cases, limitations and a minimal Vue example. The [repository guide](AGENTS.md) explains the source layout, builds and tests.

## Local development

We recommend Node.js 22.12 or later and npm. Run these commands at the repository root, then open the local URL shown in the terminal to use the editor and browse the documentation.

```bash
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm test` | Run the automated tests. |
| `npm run test:site` | Build the site, check static pages and the sitemap, then test interactions and layouts in Chrome. |
| `npm run test:seo` | Check all 12 built pages, their metadata and internal links. |
| `npm run typecheck` | Check TypeScript and Vue template types. |
| `npm run lib` | Build the component library in `lib/`. |
| `npm run build:site` | Build the demo site and documentation in `dist/`. |
| `npm run build` | Build both the library and the site. |
| `npm run preview` | Preview the built site locally. |

GitHub Pages serves the site from the default branch. After changing the component, examples, or documentation, run `npm run build:site` and commit the updated `dist/` directory alongside your changes to keep the demo up to date. The build prerenders both languages and generates the [sitemap](https://small-stone.github.io/vCrontab/dist/sitemap.xml).

## License

[MIT](LICENSE)
