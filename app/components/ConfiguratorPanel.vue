<script setup lang="ts">
import type { PrimitiveDimensions } from '../composables/usePrimitiveDimensions'

const dimensions = defineModel<PrimitiveDimensions>('dimensions', { required: true })

const fields = [
  { key: 'width' as const, label: 'Ширина (X)' },
  { key: 'height' as const, label: 'Высота (Y)' },
  { key: 'depth' as const, label: 'Глубина (Z)' },
]
</script>

<template>
  <aside class="w-[min(18rem,calc(100vw-2rem))] px-4 py-3.5">
    <h2 class="ui-panel-title-spaced">
      Параметры
    </h2>
    <form
      class="flex flex-col gap-2.5"
      @submit.prevent
    >
      <label
        v-for="field in fields"
        :key="field.key"
        class="flex flex-col gap-1"
      >
        <span class="ui-field-label">{{ field.label }}</span>
        <input
          v-model.number="dimensions[field.key]"
          type="number"
          min="0.1"
          max="6"
          step="0.1"
          class="ui-input"
        >
      </label>
    </form>
  </aside>
</template>
