<script setup lang="ts">
import { CROSS_SECTIONS, CrossSection } from '../constants/canopy'
import { CROSS_SECTION_CATALOG } from '../constants/catalog'

const crossSection = defineModel<CrossSection>('crossSection', { required: true })

const options = CROSS_SECTIONS.map(section => ({
  value: section,
  label: CROSS_SECTION_CATALOG[section].label,
}))
</script>

<template>
  <div class="px-1 py-2">
    <OptionPicker
      v-model="crossSection"
      :options="options"
      aria-label="Сечение бруса"
    >
      <template #visual="{ option }">
        <img
          :src="CROSS_SECTION_CATALOG[option.value].image"
          :alt="option.label"
          class="ui-catalog-image"
        >
      </template>
    </OptionPicker>
  </div>
</template>
