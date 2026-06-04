<script setup lang="ts">
import {
  SELECTABLE_GARLAND_LAYOUTS,
  GARLAND_LAYOUT_LABELS,
  type GarlandLayout,
} from '../constants/lighting'

const garlandLayout = defineModel<GarlandLayout>('garlandLayout', { required: true })
</script>

<template>
  <div class="px-1 py-2">
    <ul
      class="m-0 flex list-none flex-col gap-0.5 p-0"
      role="listbox"
      aria-label="Вариант освещения"
    >
      <li
        v-for="layout in SELECTABLE_GARLAND_LAYOUTS"
        :key="layout"
      >
        <button
          type="button"
          class="ui-option-btn"
          :class="{ 'ui-option-btn-active': layout === garlandLayout }"
          role="option"
          :aria-selected="layout === garlandLayout"
          @click="garlandLayout = layout"
        >
          <span class="ui-option-btn-inner">
            {{ GARLAND_LAYOUT_LABELS[layout] }}
          </span>
        </button>
      </li>
    </ul>
  </div>
</template>
