<script setup lang="ts">
import type { MainView } from '../constants/modes'

defineProps<{
  view: MainView
}>()
</script>

<template>
  <!-- Временные иконки; заменить на SVG из дизайна -->
  <svg
    viewBox="0 0 24 24"
    class="size-6 shrink-0"
    aria-hidden="true"
  >
    <template v-if="view === 'overview'">
      <path
        d="M12 5c-4 0-7 2.5-7 5.5S8 16 12 16s7-2.5 7-5.5S16 5 12 5Z"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
      />
      <circle
        cx="12"
        cy="10.5"
        r="2.25"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
      />
    </template>
    <template v-else-if="view === 'editing'">
      <path
        d="m14.7 6.3 1 1-9.4 9.4H5v-1.3l9.4-9.4 1 1Z"
        fill="currentColor"
      />
      <path
        d="M16 4l4 4-1.3 1.3-4-4L16 4Z"
        fill="currentColor"
      />
      <rect
        x="4"
        y="17"
        width="16"
        height="3"
        rx="1"
        fill="currentColor"
      />
    </template>
    <template v-else>
      <path
        d="M5 8h14v11H5V8Z"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linejoin="round"
      />
      <path
        d="M8 8V6.5A2.5 2.5 0 0 1 10.5 4h3A2.5 2.5 0 0 1 16 6.5V8"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
      />
      <path
        d="M5 12h14"
        stroke="currentColor"
        stroke-width="1.75"
      />
    </template>
  </svg>
</template>
