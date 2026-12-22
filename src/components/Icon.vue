<script setup lang="ts">
const paths = {
  copy: 'M9 9h11v12H9z M5 15H3V3h11v2',
  check: 'M4 12l5 5L20 6',
  edit: 'M14 5l5 5 M4 20l5-1L21 7a2 2 0 000-3l-1-1a2 2 0 00-3 0L5 15z',
  reset: 'M3 4v6h6 M3.5 10a9 9 0 119 11 9 9 0 01-7-3',
  clock: 'M21 12a9 9 0 11-18 0 9 9 0 1118 0 M12 7v5l3.5 2',
  sliders: 'M3 7h3m6 0h9M3 17h10m6 0h2 M12 7a3 3 0 11-6 0 3 3 0 116 0 M19 17a3 3 0 11-6 0 3 3 0 116 0',
  terminal: 'M3 5l7 7-7 7 M12 19h9',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  moon: 'M21 13.2A9 9 0 1110.8 3 7.5 7.5 0 0021 13.2Z',
  sun: 'M17 12a5 5 0 11-10 0 5 5 0 1110 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M20 4l-1.5 1.5m-13 13L4 20',
  bolt: 'M14 2L4 14h7l-1 8 10-12h-7z',
  book: 'M12 6c-2-2-6-2-10-2v15c4 0 8 0 10 2 2-2 6-2 10-2V4c-4 0-8 0-10 2v15',
  calendar: 'M3 5h18v16H3zM7 3v4M17 3v4M3 10h18',
  globe: 'M22 12a10 10 0 11-20 0 10 10 0 1120 0 M2 12h20 M12 2a15 15 0 010 20 15 15 0 010-20',
  close: 'M5 5l14 14M5 19L19 5',
}
defineProps<{ name: keyof typeof paths }>()
</script>
<template>
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    stroke="currentColor"
    fill="none"
    stroke-width="1.9"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="paths[name]" />
  </svg>
</template>
