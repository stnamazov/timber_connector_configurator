<script setup lang="ts">
import { FURNITURE_CATALOG } from '../constants/catalog'
import {
  FurnitureLayout,
  SELECTABLE_FURNITURE_LAYOUTS,
  isFurnitureLayoutSelected,
  toggleFurnitureLayout,
} from '../constants/furniture'

const furnitureLayouts = defineModel<FurnitureLayout[]>('furnitureLayouts', { required: true })

const options = SELECTABLE_FURNITURE_LAYOUTS.map(layout => ({
  value: layout,
  label: FURNITURE_CATALOG[layout].label,
  image: FURNITURE_CATALOG[layout].image,
}))

function isSelected(layout: FurnitureLayout): boolean {
  if (layout === FurnitureLayout.None)
    return false

  return isFurnitureLayoutSelected(furnitureLayouts.value, layout)
}

function onOptionClick(layout: FurnitureLayout) {
  furnitureLayouts.value = toggleFurnitureLayout(furnitureLayouts.value, layout)
}
</script>

<template>
  <div class="px-1 py-2">
    <HorizontalOptionScroller aria-label="Мебель и дополнительные элементы">
      <button
        v-for="option in options"
        :key="option.value"
        type="button"
        class="ui-choice-tile"
        :class="{ 'ui-choice-tile-active': isSelected(option.value) }"
        role="option"
        :aria-selected="isSelected(option.value)"
        :aria-label="option.label"
        @click="onOptionClick(option.value)"
      >
        <span class="ui-choice-tile-visual">
          <img
            :src="option.image"
            :alt="option.label"
            class="ui-catalog-image"
          >
        </span>
        <span class="ui-choice-tile-label">{{ option.label }}</span>
      </button>
    </HorizontalOptionScroller>
  </div>
</template>
