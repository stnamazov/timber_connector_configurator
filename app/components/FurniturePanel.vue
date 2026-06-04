<script setup lang="ts">
import {
  FURNITURE_LAYOUTS,
  FURNITURE_LAYOUT_LABELS,
  type FurnitureLayout,
} from '../constants/furniture'

const furnitureLayout = defineModel<FurnitureLayout>('furnitureLayout', { required: true })
</script>

<template>
  <div class="px-1 py-2">
    <ul
      class="m-0 flex list-none flex-col gap-0.5 p-0"
      role="listbox"
      aria-label="Мебель и дополнительные элементы"
    >
      <li
        v-for="layout in FURNITURE_LAYOUTS"
        :key="layout"
      >
        <button
          type="button"
          class="ui-option-btn"
          :class="{ 'ui-option-btn-active': layout === furnitureLayout }"
          role="option"
          :aria-selected="layout === furnitureLayout"
          @click="furnitureLayout = layout"
        >
          <span class="ui-option-btn-inner">
            {{ FURNITURE_LAYOUT_LABELS[layout] }}
          </span>
        </button>
      </li>
    </ul>
  </div>
</template>
