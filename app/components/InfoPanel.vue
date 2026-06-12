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
  furnitureLayout: FurnitureLayout
}>()

const estimate = computed(() =>
  computeCanopyEstimate(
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
  <aside class="flex w-[min(22rem,calc(100vw-2rem))] flex-col px-4 pb-4 pt-1">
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

    <div
      v-if="estimate.lines.length"
      class="mt-2 flex items-center gap-2 border-t border-slate-200 pt-3"
    >
      <span class="flex-1 text-sm font-semibold text-slate-700">Итого</span>
      <span class="text-base font-semibold tabular-nums text-slate-900">
        {{ formatMoney(estimate.total) }}
      </span>
    </div>
  </aside>
</template>
