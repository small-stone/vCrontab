# vCrontab

vCrontab is a Vue 3 editor for Quartz-style cron schedules. The npm package is `vcrontab`. For a quick assessment of project fit, limitations, and a working Vue example, start with [llms.txt](llms.txt). The [English guide](docs/en/guide.md) and [中文指南](docs/guide.md) cover integration.

## What the component does

- Users can edit a schedule visually, paste an expression, validate it and preview up to five upcoming local run times. A separate scheduler executes jobs.
- Version 1.x supports Vue 3.3 and later in the 3.x series, TypeScript and both Chinese and English. Import `vcrontab/style.css` once when rendering the editor.
- Use `v-model` for immediate changes. In a confirmation dialog, pass `expression` and save on `fill`. The `hide` event also fires on cancellation.
- Inputs have six fields plus an optional year. The weekday range is Sunday (`1`) through Saturday (`7`). For example, `0 30 9 ? * MON-FRI` means 09:30 on weekdays. See [syntax](docs/en/syntax.md) for five-field conversion and calendar rules.

## Source map

- [src/index.ts](src/index.ts) exports the component, functions and types. [src/types.ts](src/types.ts) defines the Vue props and events.
- [src/cron/parse.ts](src/cron/parse.ts) validates and normalizes fields. [src/cron/index.ts](src/cron/index.ts) computes run times strictly after the start date in the runtime's local time zone.
- [src/editor.ts](src/editor.ts) manages draft and committed values. [src/components](src/components) contains the Vue controls. [src/describe.ts](src/describe.ts) produces the schedule summary.
- [site](site) contains the demo and documentation reader. It loads Markdown from [docs](docs) and [docs/en](docs/en). The two READMEs link to the corresponding language.

## Working in this repository

Use npm with Node.js 24 as specified in `.nvmrc`. Run `npm ci` to install dependencies and `npm run dev` to start the site. The code uses Vue single-file components, TypeScript in strict mode and the Prettier settings in `package.json`.

- `npm run typecheck` checks TypeScript and Vue templates.
- `npm test` runs the parser, calendar, summary and component tests.
- `npm run test:site` builds the site, validates the static output and checks it in a local Chrome installation with Playwright. Use `npm run test:seo` to check an existing build without Chrome.
- `npm run build` builds the npm library in `lib/` and the site in `dist/`. Use `npm run build:site` for site-only changes.

[site/routes.ts](site/routes.ts) defines the public URLs. The build renders [site/App.vue](site/App.vue) into HTML for each route and emits a sitemap. Keep the initial render independent of browser APIs and check the page titles and descriptions in [site/metadata.ts](site/metadata.ts) when adding content.

GitHub Pages serves the repository root and the built site under `dist/`. Edit the source files and rebuild before committing the corresponding generated site files. When public behavior changes, update the relevant Chinese and English examples, API notes and [llms.txt](llms.txt).
