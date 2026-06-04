<script setup lang="ts">
import FurniturePrimitives, { type FurniturePieceSpec } from './FurniturePrimitives.vue'

defineProps<{
  /** Y точки крепления к верхним брусьям (верх качелей). */
  anchorY: number
}>()

/**
 * Локальная система: y = 0 — верхняя точка крепления (потолок конструкции).
 * Все position[1] ≤ 0, верхняя грань балки на y = 0.
 */
const pieces: FurniturePieceSpec[] = [
  { position: [0, -0.04, 0], size: [1.4, 0.08, 0.1], color: '#8b6914' },
  { position: [-0.38, -0.58, 0], size: [0.035, 1.0, 0.035], color: '#4a4a4a' },
  { position: [0.38, -0.58, 0], size: [0.035, 1.0, 0.035], color: '#4a4a4a' },
  { position: [0, -1.12, 0], size: [0.55, 0.07, 0.38], color: '#6d8f71' },
]
</script>

<template>
  <FurniturePrimitives
    :anchor-y="anchorY"
    :pieces="pieces"
  />
</template>
