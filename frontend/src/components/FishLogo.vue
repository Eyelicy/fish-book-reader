<template>
  <svg
    class="fish-logo-mark"
    viewBox="0 0 64 64"
    role="img"
    aria-label="Fish-book"
  >
    <defs>
      <linearGradient :id="gradientId" x1="8" y1="8" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop stop-color="#31a8ff" />
        <stop offset="1" stop-color="#0068ff" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="17" :fill="`url(#${gradientId})`" />
    <path
      d="M14 31.5c7.6-9.2 19.8-12.2 30.2-6.2l7.2-5.1-1.7 9.3 4.3 1.9-5.6 3.8c1 2.2 1.5 4.5 1.5 6.8-8.5 8.4-23.2 10.5-35.9-2.2 4.2-.4 7.2-1.7 10-4.1-3.2-.9-6.3-2.3-10-4.2Z"
      fill="#fff"
    />
    <circle cx="43.6" cy="29.2" r="2.2" fill="#1268e8" />
    <path
      d="M22.8 31.3c4.8 1.3 9.6 1.2 14.6-.2M22.6 35.4c5.9 2.6 12.3 3 18.9 1.3"
      fill="none"
      stroke="#8fd4ff"
      stroke-width="1.8"
      stroke-linecap="round"
    />
  </svg>
</template>

<script setup lang="ts">
import { useId } from 'vue'

const gradientId = `fish-logo-gradient-${useId()}`
</script>

<style scoped>
.fish-logo-mark {
  display: block;
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 5px 12px rgba(0, 111, 255, 0.24));
}
</style>
