<script setup lang="ts">
import {
  CubeIcon,
  EyeIcon,
  PencilSquareIcon,
} from '@heroicons/vue/24/outline'
import type { MainView } from '../constants/modes'

defineProps<{
  view: MainView
}>()
</script>

<template>
  <EyeIcon v-if="view === 'overview'" class="size-6 shrink-0" aria-hidden="true" />
  <PencilSquareIcon v-else-if="view === 'editing'" class="size-6 shrink-0" aria-hidden="true" />
  <CubeIcon v-else class="size-6 shrink-0" aria-hidden="true" />
</template>
