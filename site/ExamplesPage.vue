<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import Icon from '../src/components/Icon.vue'
import type { CronLocale } from '../src'
import { examples, type Group } from './examples'
import { messages } from './i18n'

const props = defineProps<{ locale: CronLocale }>()
defineEmits<{ load: [value: string] }>()
const t = computed(() => messages[props.locale])
const group = shallowRef<Group>('all')
const groups: Group[] = ['all', ...new Set(examples.map((item) => item.group))]
const items = computed(() =>
  examples.filter((item) => group.value === 'all' || item.group === group.value),
)
</script>
<template>
  <section class="examples">
    <h1>{{ t.presets }}</h1>
    <p>{{ t.examplesIntro }}</p>
    <div class="chips" role="group" :aria-label="t.filter">
      <button v-for="name of groups" :key="name" :aria-pressed="group === name" @click="group = name">
        {{ t.groups[name] }}
      </button>
    </div>
    <div class="collection">
      <button v-for="item in items" :key="item.value" @click="$emit('load', item.value)">
        <span>{{ item.name[locale] }}</span>
        <code>{{ item.value }}</code>
        <Icon name="arrow" />
      </button>
    </div>
  </section>
</template>
<style scoped>
.examples {
  padding: 48px 0 32px;
}
h1 {
  margin: 0;
  font-size: 36px;
  letter-spacing: -1px;
}
p {
  color: var(--muted);
  line-height: 1.8;
  margin: 10px 0 22px;
}
.collection {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 24px;
  gap: 0 44px;
}
.collection button {
  display: grid;
  grid-template-columns: 1fr 24px;
  gap: 8px 14px;
  align-items: center;
  text-align: left;
  padding: 22px 8px;
  border-bottom: 1px solid var(--line);
  font-weight: 600;
}
.collection button:hover {
  color: var(--strong);
  background: var(--paper);
}
code {
  font: 15px var(--mono);
  color: var(--muted);
}
svg {
  grid-column: 2;
  grid-row: 1/3;
  color: var(--accent);
}
@media (max-width: 730px) {
  .collection {
    grid-template-columns: 1fr;
  }
  .examples {
    padding-top: 28px;
  }
}
</style>
