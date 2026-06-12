<script setup lang="ts">
import { computed } from 'vue'
import type { CanopyDimensions } from '../constants/canopyConfig'
import {
  BaseType,
  type CrossSection,
} from '../constants/canopy'
import type { FurnitureLayout } from '../constants/furniture'
import type { GarlandLayout } from '../constants/lighting'
import {
  computeCanopyEstimate,
  formatMoney,
} from '../utils/price'

const props = defineProps<{
  dimensions: CanopyDimensions
  baseType: BaseType
  crossSection: CrossSection
  garlandLayout: GarlandLayout
  furnitureLayouts: FurnitureLayout[]
}>()

const estimate = computed(() =>
  computeCanopyEstimate(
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
  <aside class="flex min-h-0 flex-1 flex-col">
    <div class="min-h-0 flex-1 overflow-y-auto px-4">
      <ul
        v-if="estimate.lines.length"
        class="m-0 list-none p-0"
      >
        <li
          v-for="line in estimate.lines"
          :key="line.id"
        >
          <PurchaseLineItem :item="line" />
        </li>
      </ul>

      <p
        v-else
        class="m-0 py-4 text-sm text-slate-500"
      >
        Нет позиций для расчёта
      </p>
    </div>

    <div
      v-if="estimate.lines.length"
      class="shrink-0 border-t border-slate-200 px-4 pb-4 pt-3"
    >
      <div class="flex items-center gap-2">
        <span class="flex-1 text-sm font-semibold text-slate-700">Итого</span>
        <span class="text-base font-semibold tabular-nums text-slate-900">
          {{ formatMoney(estimate.total) }}
        </span>
      </div>
    </div>
  </aside>
</template>
