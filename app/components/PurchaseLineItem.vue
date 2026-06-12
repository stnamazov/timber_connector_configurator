<script setup lang="ts">
import type { PurchaseLineItem } from '../utils/price'
import { formatMoney, formatPurchaseQuantity } from '../utils/price'

defineProps<{
  item: PurchaseLineItem
}>()
</script>

<template>
  <article class="border-b border-slate-100 py-3 last:border-b-0">
    <div class="flex items-start gap-3">
      <div
        class="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
      >
        <img
          v-if="item.image"
          :src="item.image"
          :alt="item.label"
          class="size-11 object-contain"
        >
      </div>

      <div class="min-w-0 flex-1 pt-0.5">
        <p class="m-0 text-sm font-semibold leading-snug text-slate-900">
          {{ item.label }}
        </p>
        <p class="m-0 mt-1 text-sm tabular-nums text-slate-600">
          {{ formatMoney(item.unitPrice) }} × {{ formatPurchaseQuantity(item.quantity, item.quantityUnit) }}
        </p>
      </div>

      <p class="m-0 shrink-0 pt-0.5 text-sm font-semibold tabular-nums text-slate-900">
        {{ formatMoney(item.total) }}
      </p>
    </div>

    <div
      v-if="item.links?.ozon || item.links?.wildberries"
      class="mt-2.5 flex flex-wrap gap-2 pl-[calc(3.5rem+0.75rem)]"
    >
      <a
        v-if="item.links?.ozon"
        :href="item.links.ozon"
        target="_blank"
        rel="noopener noreferrer"
        class="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50"
      >
        Купить на Озон
      </a>
      <a
        v-if="item.links?.wildberries"
        :href="item.links.wildberries"
        target="_blank"
        rel="noopener noreferrer"
        class="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50"
      >
        Купить на ВБ
      </a>
    </div>
  </article>
</template>
