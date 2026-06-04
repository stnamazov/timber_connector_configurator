<script setup lang="ts">
import { TIMBER_SWATCHES } from '../constants/canopy'

const timberColor = defineModel<string>('timberColor', { required: true })

const options = TIMBER_SWATCHES.map(swatch => ({
  value: swatch.color,
  label: swatch.label,
}))
</script>

<template>
  <div class="px-1 py-2">
    <OptionPicker
      v-model="timberColor"
      :options="options"
      aria-label="Цвет дерева"
    >
      <template #visual="{ option }">
        <span
          class="size-full rounded-md border border-slate-300/60"
          :style="{ backgroundColor: option.value }"
        />
      </template>
    </OptionPicker>
  </div>
</template>
