<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{
  label: string
  value: number
  min: number
  max: number
  names?: string[]
}>()
const emit = defineEmits<{ change: [value: number] }>()
const options = computed(() =>
  Array.from({ length: props.max - props.min + 1 }, (_, i) => i + props.min),
)
function change(event: Event) {
  const el = event.target as HTMLInputElement
  const n =
    el.value === ''
      ? props.value
      : Math.max(props.min, Math.min(props.max, Math.trunc(Number(el.value))))
  el.value = String(n)
  emit('change', n)
}
</script>
<template>
  <select v-if="names" class="vc-select" :aria-label="label" :value="value" @change="change">
    <option v-for="n of options" :key="n" :value="n">{{ names[n - 1] }}</option>
  </select>
  <span v-else class="vc-number">
    <button
      type="button"
      :aria-label="label + ' −'"
      :disabled="value <= min"
      @click="emit('change', value - 1)"
    >
      −
    </button>
    <input
      type="number"
      inputmode="numeric"
      :class="{ year: max > 999 }"
      :aria-label="label"
      :min="min"
      :max="max"
      :value="value"
      @change="change"
      @keydown.enter.prevent="change"
    />
    <button
      type="button"
      :aria-label="label + ' +'"
      :disabled="value >= max"
      @click="emit('change', value + 1)"
    >
      +
    </button>
  </span>
</template>
<style scoped>
.vc-number,
.vc-select {
  display: inline-flex;
  align-items: center;
  height: 34px;
  background: var(--vc-paper);
  border: 1px solid var(--vc-line);
  border-radius: 7px;
  color: var(--vc-ink);
  padding: 0 2px;
  font: inherit;
}
.vc-number:focus-within,
.vc-select:focus {
  border-color: var(--vc-accent);
}
.vc-number input,
.vc-number button {
  color: inherit;
  border: 0;
  background: none;
  padding: 0;
  text-align: center;
  appearance: textfield;
  font: 500 14px var(--vc-mono);
  width: 32px;
}
.vc-number .year {
  width: 44px;
}
.vc-number input::-webkit-inner-spin-button,
.vc-number input::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.vc-number button {
  font:
    16px/28px Arial,
    sans-serif;
  width: 25px;
  color: var(--vc-muted);
}
.vc-number button:hover:enabled {
  color: var(--vc-accent);
}
.vc-number button:disabled {
  cursor: default;
  opacity: 0.45;
}
</style>
