<script setup lang="ts">
import { GARLAND_LAYOUT_CATALOG } from '../constants/catalog'
import {
  SELECTABLE_GARLAND_LAYOUTS,
  type GarlandLayout,
} from '../constants/lighting'

const garlandLayout = defineModel<GarlandLayout>('garlandLayout', { required: true })

const options = SELECTABLE_GARLAND_LAYOUTS.map(layout => ({
  value: layout,
  label: GARLAND_LAYOUT_CATALOG[layout].label,
  image: GARLAND_LAYOUT_CATALOG[layout].image,
}))
</script>

<template>
  <div class="px-1 py-2">
    <OptionPicker
      v-model="garlandLayout"
      :options="options"
      aria-label="Вариант освещения"
    >
      <template #visual="{ option }">
        <img
          :src="GARLAND_LAYOUT_CATALOG[option.value].image"
          :alt="option.label"
          class="ui-catalog-image"
        >
      </template>
    </OptionPicker>
  </div>
</template>
