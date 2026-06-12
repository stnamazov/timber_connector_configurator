<script setup lang="ts">
import { BASE_TYPES, BaseType } from '../constants/canopy'
import { BASE_TYPE_CATALOG } from '../constants/catalog'

const baseType = defineModel<BaseType>('baseType', { required: true })

const options = BASE_TYPES.map(type => ({
  value: type,
  label: BASE_TYPE_CATALOG[type].label,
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
          :src="BASE_TYPE_CATALOG[option.value].image"
          :alt="option.label"
          class="ui-catalog-image"
        >
      </template>
    </OptionPicker>
  </div>
</template>
