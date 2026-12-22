<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef } from 'vue'

const time = shallowRef('0000')
function sync() {
  const date = new Date()
  time.value = [date.getHours(), date.getMinutes()].map((n) => String(n).padStart(2, '0')).join('')
}
let timer: ReturnType<typeof setInterval>
onMounted(() => {
  sync()
  timer = setInterval(sync, 1000)
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <svg class="clock" viewBox="0 0 548 254" aria-hidden="true">
    <defs>
      <linearGradient id="shell" x2="0" y2="1">
        <stop stop-color="#ffbd7f" />
        <stop offset=".07" stop-color="#ff863d" />
        <stop offset=".4" stop-color="#ff7124" />
        <stop offset=".93" stop-color="#fa5714" />
        <stop offset="1" stop-color="#d73d08" />
      </linearGradient>
      <linearGradient id="right" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#ffba69" />
        <stop offset=".16" stop-color="#fa7221" />
        <stop offset=".34" stop-color="#dd4d0d" />
        <stop offset=".9" stop-color="#c03a08" />
        <stop offset="1" stop-color="#8e260b" />
      </linearGradient>
      <linearGradient id="top" x1="0" y1="0" x2=".9" y2=".35">
        <stop stop-color="#ffb76d" />
        <stop offset=".25" stop-color="#ffce94" />
        <stop offset=".67" stop-color="#ff9950" />
        <stop offset="1" stop-color="#ff8536" />
      </linearGradient>
      <linearGradient id="knob">
        <stop stop-color="#ffda9b" />
        <stop offset=".22" stop-color="#fd9137" />
        <stop offset=".7" stop-color="#d94508" />
        <stop offset="1" stop-color="#f56e1e" />
      </linearGradient>
      <linearGradient id="rim" x2=".2" y2="1">
        <stop stop-color="#a9390d" />
        <stop offset=".4" stop-color="#fa631e" />
        <stop offset="1" stop-color="#ffb467" />
      </linearGradient>
      <linearGradient id="dial" x2="0" y2="1">
        <stop stop-color="#fffdf7" />
        <stop offset=".48" stop-color="#eee9df" />
        <stop offset=".505" stop-color="#fffffc" />
        <stop offset="1" stop-color="#fbfaf4" />
      </linearGradient>
      <linearGradient id="keys" x2=".2" y2="1">
        <stop stop-color="#4a4949" />
        <stop offset="1" stop-color="#141417" />
      </linearGradient>
      <pattern id="grid" width="104" height="42" patternUnits="userSpaceOnUse">
        <path d="M0 0L104 42M0 42L104 0" stroke="currentColor" opacity=".22" stroke-width=".8" />
      </pattern>
      <radialGradient id="fade">
        <stop offset=".24" stop-color="white" />
        <stop offset="1" stop-color="white" stop-opacity="0" />
      </radialGradient>
      <mask id="faded"><ellipse cx="278" cy="146" rx="292" ry="132" fill="url(#fade)" /></mask>
      <filter id="blur" x="-50%" width="200%" y="-90%" height="300%">
        <feGaussianBlur stdDeviation="10" />
      </filter>
    </defs>
    <rect width="548" height="254" fill="url(#grid)" mask="url(#faded)" />
    <g fill="none" stroke="#ff853e" stroke-width="1.4">
      <path
        d="M51 105L155 147L52 189L156 231L260 189L365 231L520 168"
        stroke-dasharray="4 4"
        opacity=".8"
      />
      <path d="M103 84L155 63L259 105L365 63L468 105L415 126L468 147" stroke-dasharray="4 4" />
      <g fill="#ff803e" stroke="none">
        <circle cx="51" cy="105" r="4" />
        <circle cx="468" cy="147" r="4" />
        <circle cx="365" cy="231" r="3" />
      </g>
      <g stroke-width="2" stroke-linecap="round">
        <path d="M122 35v12m-6-6h12 M466 58v14m-7-7h14 M73 160v10m-5-5h10" />
      </g>
    </g>
    <g transform="matrix(.985 .155 0 1 122 49)">
      <path d="M-10 135L245 145L326 88L49 76Z" fill="#623015" opacity=".24" filter="url(#blur)" />
      <path d="M6 133L248 137L307 101L62 96Z" fill="#391903" opacity=".32" filter="url(#blur)" />
      <g fill="url(#keys)">
        <rect x="21" y="108" width="30" height="23" rx="6" />
        <rect x="202" y="108" width="30" height="23" rx="6" />
        <rect x="259" y="87" width="27" height="21" rx="6" />
      </g>
      <path d="M218 4L282-29Q305-29 305-6V70Q305 86 292 94L252 118H214Z" fill="url(#right)" />
      <path d="M8 4L52-23Q61-29 72-29H282Q292-29 297-24L252 6Z" fill="url(#top)" />
      <path d="M45-18l213 0" stroke="#fff1d4" opacity=".42" />
      <g transform="translate(87 -16)">
        <ellipse rx="24" ry="6" cy="3" fill="#bf440c" opacity=".6" />
        <path d="M-20-8v10a20 5 0 0040 0v-10" fill="url(#knob)" />
        <ellipse rx="20" ry="5" cy="-8" fill="#ffb462" stroke="#ffe2a5" stroke-width="1" />
      </g>
      <path d="M195-13L210-22H258L243-13Z" fill="#b44110" opacity=".5" />
      <path d="M198-15V-21L210-28H255V-22L242-15Z" fill="url(#knob)" />
      <path d="M198-21L210-28H255L242-21Z" fill="#ffb46c" />
      <g transform="translate(273,34) skewY(-32)">
        <rect v-for="i in 6" :key="i" y="0" :x="i * 3.9" width="1.7" height="38" rx="1" fill="#9e2d0a" />
      </g>
      <rect width="265" height="122" rx="23" fill="url(#shell)" />
      <path
        d="M4 13Q10 1 24 1H242Q257 1 262 14"
        fill="none"
        stroke="#ffdeae"
        stroke-width="2"
        opacity=".8"
      />
      <rect x="11" y="11" width="243" height="100" rx="17" fill="url(#rim)" />
      <rect
        x="14"
        y="14"
        width="237"
        height="94"
        rx="15"
        fill="url(#keys)"
        stroke="#272322"
        stroke-width="2"
      />
      <rect x="18" y="18" width="229" height="86" rx="12" fill="#1c1c1f" />
      <g
        v-for="(digit, i) in time"
        :key="i"
        :transform="'translate(' + (23 + i * 52 + (i > 1 ? 15 : 0)) + ' 22)'"
      >
        <rect width="48" height="79" rx="7" y="1" fill="#837a6f" />
        <rect width="48" height="78" rx="7" fill="url(#dial)" />
        <text
          x="24"
          y="62"
          text-anchor="middle"
          fill="#292a2e"
          font-size="66"
          font-weight="bold"
          font-family="Arial, sans-serif"
        >
          {{ digit }}
        </text>
        <path d="M0 39h48" stroke="#18181c" stroke-width="1.3" opacity=".9" />
        <path d="M0 40h48" stroke="#fff" stroke-width=".7" opacity=".65" />
        <path d="M1 35v8M47 35v8" stroke="#303034" stroke-width="3" />
      </g>
      <g fill="#ff853e">
        <circle cx="132.5" cy="50" r="3.1" />
        <circle cx="132.5" cy="72" r="3.1" />
      </g>
    </g>
  </svg>
</template>
<style scoped>
.clock {
  display: block;
  color: var(--muted);
  user-select: none;
  pointer-events: none;
}
</style>
