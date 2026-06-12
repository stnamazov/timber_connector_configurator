<script setup lang="ts">
import { MoonIcon, SunIcon } from '@heroicons/vue/24/outline'

const isNight = defineModel<boolean>('isNight', { required: true })

function toggle() {
  isNight.value = !isNight.value
}
</script>

<template>
  <button
    type="button"
    class="ui-icon-btn-round"
    :title="isNight ? 'Ночь' : 'День'"
    :aria-label="isNight ? 'Переключить на день' : 'Переключить на ночь'"
    :aria-pressed="isNight"
    @click="toggle"
  >
    <span class="ui-icon-btn-round-inner">
      <MoonIcon v-if="isNight" class="size-6" aria-hidden="true" />
      <SunIcon v-else class="size-6" aria-hidden="true" />
    </span>
  </button>
</template>
