<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import Icon from './Icon.vue'
import type { CronLocale } from '../cron'

const props = defineProps<{
  expression: string
  draft?: string
  summary: string
  error: string
  locale: CronLocale
}>()
const emit = defineEmits<{
  edit: []
  apply: []
  cancel: []
  input: [text: string]
}>()
const input = ref<HTMLInputElement>()
const copied = ref(false)
const t = (zh: string, en: string) => (props.locale === 'en' ? en : zh)
let timer: ReturnType<typeof setTimeout>
onBeforeUnmount(() => clearTimeout(timer))
watch(
  () => props.expression,
  () => {
    copied.value = false
  },
)
async function startEdit() {
  emit('edit')
  await nextTick()
  input.value?.select()
}
async function copy() {
  try {
    await navigator.clipboard.writeText(props.expression)
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    await startEdit()
  }
}
</script>
<template>
  <div class="bar">
    <div class="main">
      <div class="code">
        <Icon name="terminal" />
        <input
          v-if="draft !== undefined"
          ref="input"
          :value="draft"
          :aria-label="t('Cron 表达式', 'Cron expression')"
          spellcheck="false"
          autocomplete="off"
          :aria-invalid="!!error"
          @input="emit('input', ($event.target as HTMLInputElement).value)"
          @keydown.enter.prevent="emit('apply')"
          @keydown.esc.prevent.stop="emit('cancel')"
        />
        <code v-else>{{ expression || t('表达式无效', 'Invalid expression') }}</code>
      </div>
      <div v-if="error" class="error" role="alert">{{ error }}</div>
      <div v-else class="summary">
        <span class="tick"><Icon name="check" /></span>{{ summary }}
      </div>
    </div>
    <div v-if="draft !== undefined" class="buttons">
      <button type="button" @click="emit('cancel')">{{ t('放弃编辑', 'Discard') }}</button>
      <button type="button" class="vc-primary" :disabled="!!error" @click="emit('apply')">
        <Icon name="check" />{{ t('应用', 'Apply') }}
      </button>
    </div>
    <div v-else class="buttons">
      <button type="button" @click="startEdit"><Icon name="edit" />{{ t('编辑', 'Edit') }}</button>
      <button type="button" class="vc-primary" :disabled="!!error" @click="copy">
        <Icon :name="copied ? 'check' : 'copy'" />{{
          copied ? t('已复制', 'Copied') : t('复制表达式', 'Copy Cron')
        }}
      </button>
    </div>
  </div>
</template>
<style scoped>
.bar {
  background: var(--vc-code, #22252c);
  border-radius: 16px;
  padding: 24px 30px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  color: white;
}
.main {
  flex: 1;
  min-width: 0;
}
.code {
  display: flex;
  align-items: center;
  gap: 15px;
}
.code > svg {
  color: #ff844d;
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  stroke-width: 2.5;
}
.code code,
.code input {
  color: #fff;
  font: 600 28px/1.25 var(--vc-mono);
  word-spacing: 5px;
  letter-spacing: 0.03em;
  overflow-wrap: anywhere;
}
.code input {
  width: 100%;
  min-width: 0;
  background: transparent;
  border: none;
  padding: 0;
  border-bottom: 1px solid #ff8550;
}
.summary,
.error {
  display: flex;
  align-items: center;
  margin-top: 10px;
  gap: 9px;
  font-size: 14px;
  line-height: 1.5;
  color: #d6d9df;
  overflow-wrap: anywhere;
}
.error {
  color: #ffb599;
}
.tick {
  width: 16px;
  height: 16px;
  border: 1.6px solid #72d9af;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  margin: 0 5px;
}
.tick svg {
  width: 11px;
  height: 11px;
  color: #72d9af;
  stroke-width: 3.3;
}
.buttons {
  display: flex;
  align-items: center;
  gap: 12px;
}
.buttons button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 43px;
  padding: 0 19px;
  color: #fff;
  background: #ffffff0d;
  border: 1px solid #ffffff3b;
  border-radius: 9px;
  font-weight: 500;
  font-size: 14px;
  line-height: 1.4;
}
.buttons button:hover {
  background: #ffffff20;
}
.buttons .vc-primary {
  background: var(--vc-accent);
  border-color: var(--vc-accent);
  min-width: 140px;
}
.buttons .vc-primary:hover {
  background: var(--vc-strong);
}
@container vc (max-width: 690px) {
  .bar {
    padding: 20px;
    flex-wrap: wrap;
    gap: 16px;
  }
  .main {
    flex-basis: 100%;
  }
  .code code,
  .code input {
    font-size: 21px;
    word-spacing: 0;
    letter-spacing: 0;
  }
  .code {
    gap: 10px;
  }
  .buttons {
    width: 100%;
    gap: 10px;
  }
  .buttons button {
    height: 38px;
    flex: 1;
    padding: 0 8px;
  }
}
</style>
