<script setup lang="ts">
import { computed } from 'vue'
import type { CanopyDimensions } from '../constants/canopyConfig'
import type { BaseType, CrossSection } from '../constants/canopy'
import type { FurnitureLayout } from '../constants/furniture'
import type { GarlandLayout } from '../constants/lighting'
import { formatCanopyPrice } from '../utils/price'

const props = defineProps<{
  dimensions: CanopyDimensions
  baseType: BaseType
  crossSection: CrossSection
  garlandLayout: GarlandLayout
  furnitureLayout: FurnitureLayout
  active: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()

const priceLabel = computed(() =>
  formatCanopyPrice(
    props.dimensions.width,
    props.dimensions.depth,
    props.dimensions.height,
    props.baseType,
    props.crossSection,
    props.garlandLayout,
    props.furnitureLayout,
  ),
)
</script>

<template>
  <div
    class="ui-glass-pill flex items-center gap-2 p-1.5 pl-1.5 pr-4"
    aria-label="Информация и стоимость"
  >
    <button
      type="button"
      class="ui-toolbar-btn shrink-0"
      :class="{ 'ui-toolbar-btn-active': active }"
      aria-label="Информация"
      :aria-pressed="active"
      title="Информация"
      @click="emit('toggle')"
    >
      <span class="ui-toolbar-btn-inner">
        <svg
          class="size-[1.35rem]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5" />
          <circle cx="12" cy="8" r="0.6" fill="currentColor" />
        </svg>
      </span>
    </button>
    <span class="whitespace-nowrap text-base font-semibold tabular-nums text-slate-900">
      {{ priceLabel }}
    </span>
  </div>
</template>
