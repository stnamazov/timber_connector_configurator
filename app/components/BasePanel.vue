<script setup lang="ts">
import {
  BASE_TYPE_LABELS,
  BASE_TYPE_PREVIEW_IMAGES,
  BASE_TYPES,
  BaseType,
} from '../constants/canopy'

const baseType = defineModel<BaseType>('baseType', { required: true })

const options = BASE_TYPES.map(type => ({
  value: type,
  label: BASE_TYPE_LABELS[type],
}))
</script>

<template>
  <div class="px-1 py-2">
    <OptionPicker
      v-model="baseType"
      :options="options"
      aria-label="Тип основания"
    >
      <template #visual="{ option }">
        <img
          :src="BASE_TYPE_PREVIEW_IMAGES[option.value]"
          :alt="option.label"
          class="size-full object-contain p-1"
        >
      </template>
    </OptionPicker>
  </div>
</template>
