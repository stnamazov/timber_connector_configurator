<script setup lang="ts">
import { computed } from 'vue'
import type { PrimitiveDimensions } from '../composables/usePrimitiveDimensions'
import {
  BaseType,
  type CrossSection,
} from '../constants/canopy'
import {
  computeCanopyEstimate,
  formatMoney,
  formatVolume,
  TIMBER_PRICE_PER_CUBIC_METER,
} from '../utils/price'

const props = defineProps<{
  dimensions: PrimitiveDimensions
  baseType: BaseType
  crossSection: CrossSection
}>()

const estimate = computed(() =>
  computeCanopyEstimate(
    props.dimensions.width,
    props.dimensions.depth,
    props.dimensions.height,
    props.baseType,
    props.crossSection,
  ),
)

const timberLengthLabel = computed(() =>
  `${estimate.value.timberLengthMeters.toFixed(2)} м`,
)
</script>

<template>
  <aside class="flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-4 px-4 py-3.5">
    <section>
      <h3 class="ui-panel-title">
        Крепления
      </h3>
      <ul
        v-if="estimate.jointLines.length"
        class="m-0 flex list-none flex-col gap-2 p-0"
      >
        <li
          v-for="line in estimate.jointLines"
          :key="line.label"
          class="text-sm leading-snug text-slate-700"
        >
          {{ line.label }}
          {{ line.count }} шт × {{ formatMoney(line.unitPrice) }}
          = {{ formatMoney(line.total) }}
        </li>
      </ul>
      <p
        v-else
        class="m-0 text-sm text-slate-500"
      >
        —
      </p>
      <div
        v-if="estimate.jointLines.length"
        class="mt-2 flex items-center gap-2 border-t border-slate-200 pt-2 text-sm font-semibold"
      >
        <span class="flex-1 text-slate-700">Итого крепления</span>
        <span class="tabular-nums text-slate-900">{{ formatMoney(estimate.jointsSubtotal) }}</span>
      </div>
    </section>

    <section>
      <h3 class="ui-panel-title">
        Брус
      </h3>
      <p class="m-0 text-sm leading-snug text-slate-700">
        Суммарная длина {{ timberLengthLabel }}
      </p>
      <p class="m-0 mt-1.5 text-sm leading-snug text-slate-700">
        {{ formatVolume(estimate.timberVolumeCubicMeters) }}
        × {{ formatMoney(TIMBER_PRICE_PER_CUBIC_METER) }}/м³
        = {{ formatMoney(estimate.timberSubtotal) }}
      </p>
    </section>

    <section class="border-t border-slate-200 pt-3">
      <div class="flex items-center gap-2 text-sm font-semibold">
        <span class="flex-1 text-slate-700">Итого</span>
        <span class="tabular-nums text-base text-slate-900">{{ formatMoney(estimate.total) }}</span>
      </div>
    </section>
  </aside>
</template>
