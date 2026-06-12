<script setup lang="ts">
import { ShoppingCartIcon } from '@heroicons/vue/24/outline'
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
  furnitureLayouts: FurnitureLayout[]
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
    props.furnitureLayouts,
  ),
)
</script>

<template>
  <div
    class="ui-glass-pill flex items-center gap-2 pr-4"
    aria-label="Корзина и стоимость"
  >
    <button
      type="button"
      class="ui-icon-btn-round shrink-0"
      :class="{ 'ui-icon-btn-round-active': active }"
      aria-label="Корзина"
      :aria-pressed="active"
      title="Корзина"
      @click="emit('toggle')"
    >
      <span class="ui-icon-btn-round-inner">
        <ShoppingCartIcon class="size-6" aria-hidden="true" />
      </span>
    </button>
    <span class="whitespace-nowrap text-base font-semibold tabular-nums text-slate-900">
      {{ priceLabel }}
    </span>
  </div>
</template>
