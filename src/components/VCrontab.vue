<script setup lang="ts">
import { computed } from 'vue'
import { fieldLimits } from '../cron'
import { describe } from '../describe'
import type { EditorProps, EditorEvents } from '../types'
import { english, useEditor } from '../editor'
import ExpressionBar from './ExpressionBar.vue'
import FieldEditor from './FieldEditor.vue'
import RunPreview from './RunPreview.vue'
import Icon from './Icon.vue'

const props = withDefaults(defineProps<EditorProps>(), {
  showActions: true,
  showPreview: true,
  locale: 'zh-CN',
})
const emit = defineEmits<EditorEvents>()
const { parsed, draft, expression, visible, active, selected, edit, reset, cancel, apply, setField } =
  useEditor(props, (value) => emit('update:modelValue', value))
const summary = computed(() => (parsed.value.fields ? describe(parsed.value.fields, props.locale) : ''))
const en = computed(() => props.locale === 'en')
function dismiss() {
  cancel()
  emit('hide')
}
function confirm() {
  if (!expression.value) return
  if (draft.value !== undefined) apply()
  emit('fill', expression.value)
  emit('hide')
}
</script>
<template>
  <div class="vcrontab" :lang="locale">
    <ExpressionBar
      :expression="expression"
      :draft="draft"
      :locale="locale"
      :error="parsed.error"
      :summary="summary"
      @edit="edit"
      @input="draft = $event"
      @apply="apply"
      @cancel="draft = undefined"
    />
    <div class="vc-layout" :class="{ split: showPreview && visible.length }">
      <section v-if="visible.length" class="vc-panel">
        <div class="vc-heading">
          <h3><Icon name="sliders" />{{ en ? 'Schedule' : '时间配置' }}</h3>
          <button type="button" class="reset" @click="reset">
            <Icon name="reset" />{{ en ? 'Reset' : '重置' }}
          </button>
        </div>
        <div class="fields" role="group" :aria-label="en ? 'Cron fields' : 'Cron 字段'">
          <button
            v-for="field in visible"
            :key="field"
            type="button"
            :aria-pressed="field === active"
            :title="parsed.fields?.[field]"
            @click="selected = field"
          >
            {{ en ? english[field] : fieldLimits[field].label }}
            <span>{{ parsed.fields?.[field] || '–' }}</span>
          </button>
        </div>
        <fieldset v-if="parsed.fields && active" :disabled="draft !== undefined">
          <FieldEditor
            :key="active"
            :field="active"
            :value="parsed.fields[active]"
            :locale="locale"
            @change="setField"
          />
        </fieldset>
      </section>
      <RunPreview v-if="showPreview" :expression="expression" :locale="locale" />
    </div>
    <div v-if="showActions" class="actions">
      <button type="button" @click="dismiss">
        {{ en ? 'Cancel' : '取消' }}
      </button>
      <button type="button" class="confirm" :disabled="!expression" @click="confirm">
        {{ en ? 'Confirm' : '确定' }}
      </button>
    </div>
  </div>
</template>
<style scoped>
.vcrontab {
  --vc-accent: var(--vcrontab-accent, #fa6427);
  --vc-strong: var(--vcrontab-strong, #cb420b);
  --vc-ink: var(--vcrontab-text, #20242c);
  --vc-muted: var(--vcrontab-muted, #6b7280);
  --vc-paper: var(--vcrontab-bg, #fff);
  --vc-soft: var(--vcrontab-soft, #f6f7f9);
  --vc-line: var(--vcrontab-border, #e3e5e9);
  --vc-ring: var(--vcrontab-ring, #c4c9d1);
  --vc-tint: color-mix(in srgb, var(--vc-accent) 6%, var(--vc-paper));
  --vc-highlight: color-mix(in srgb, var(--vc-accent) 35%, var(--vc-paper));
  --vc-mono: 'SFMono-Regular', Consolas, 'Liberation Mono', monospace;
  container: vc / inline-size;
  color: var(--vc-ink);
  font:
    14px/1.5 -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    'PingFang SC',
    'Microsoft YaHei',
    sans-serif;
}
.vcrontab :deep(*) {
  box-sizing: border-box;
}
.vcrontab :where(:deep(button)) {
  font: inherit;
  cursor: pointer;
}
.vcrontab :deep(button:disabled) {
  cursor: default;
}
.vcrontab :deep(button:focus-visible) {
  outline: 2px solid var(--vc-accent);
  outline-offset: 2px;
}
.vc-layout {
  display: grid;
  gap: 20px;
  grid-template-columns: minmax(0, 1fr);
  margin-top: 20px;
}
.vc-layout.split {
  grid-template-columns: minmax(0, 1.7fr) minmax(355px, 1fr);
}
.vc-panel {
  background: var(--vc-paper);
  padding: 23px 25px 21px;
  border: 1px solid var(--vc-line);
  border-radius: 16px;
  box-shadow:
    0 3px 8px #16203304,
    0 1px 2px #16203304;
}
.vcrontab :deep(.vc-heading) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 30px;
  margin-bottom: 17px;
}
.vcrontab :deep(h3) {
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
}
.vcrontab :deep(h3 svg) {
  color: var(--vc-accent);
  width: 21px;
  height: 21px;
  stroke-width: 2;
}
.reset {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--vc-muted);
  border: 0;
  background: none;
  padding: 4px;
  font-size: 13px;
}
.reset:hover {
  color: var(--vc-strong);
}
.reset svg {
  width: 15px;
  height: 15px;
}
.fields {
  display: flex;
  gap: 4px;
  border-bottom: 1px solid var(--vc-line);
  margin-bottom: 16px;
}
.fields button {
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 3px;
  flex: 1;
  min-width: 0;
  padding: 7px 0 12px;
  color: var(--vc-muted);
  border: 0;
  background: none;
  position: relative;
  font-weight: 500;
}
.fields button span {
  font: 500 14px/1.35 var(--vc-mono);
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.fields button:hover,
.fields button[aria-pressed='true'] {
  color: var(--vc-strong);
  background: var(--vc-tint);
  border-radius: 8px 8px 0 0;
}
.fields button[aria-pressed='true']::after {
  content: '';
  width: 100%;
  height: 3px;
  background: var(--vc-accent);
  position: absolute;
  bottom: -1px;
  border-radius: 2px;
}
fieldset {
  padding: 0;
  border: 0;
  margin: 0;
  min-width: 0;
}
fieldset:disabled {
  opacity: 0.55;
}
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 15px;
}
.actions button {
  font-size: 14px;
  color: var(--vc-ink);
  background: var(--vc-paper);
  border: 1px solid var(--vc-line);
  padding: 8px 19px;
  border-radius: 8px;
}
.actions .confirm {
  background: var(--vc-accent);
  color: white;
  border-color: transparent;
}
.confirm:disabled {
  opacity: 0.5;
}
@container vc (max-width: 895px) {
  .vc-layout.split {
    grid-template-columns: minmax(0, 1fr);
  }
}
@container vc (max-width: 560px) {
  .vc-panel {
    padding: 16px 12px;
  }
  .vc-layout {
    gap: 14px;
    margin-top: 14px;
  }
  .fields {
    gap: 2px;
  }
  .fields button,
  .fields button span {
    font-size: 12px;
  }
  .fields button:lang(en) {
    min-width: 63px;
  }
  .fields:lang(en) {
    overflow: auto;
  }
}
</style>
