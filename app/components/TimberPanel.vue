<script setup lang="ts">
import {
  CROSS_SECTION_LABELS,
  CROSS_SECTION_PREVIEW_IMAGES,
  CROSS_SECTIONS,
  CrossSection,
} from '../constants/canopy'

const crossSection = defineModel<CrossSection>('crossSection', { required: true })

const options = CROSS_SECTIONS.map(section => ({
  value: section,
  label: CROSS_SECTION_LABELS[section],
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
          :src="CROSS_SECTION_PREVIEW_IMAGES[option.value]"
          :alt="option.label"
          class="size-full object-contain p-1"
        >
      </template>
    </OptionPicker>
  </div>
</template>
