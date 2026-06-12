<script setup lang="ts">
import { CARDBOARD_BOX_COLOR } from '../../constants/furniture'
import FurniturePrimitives, { type FurniturePieceSpec } from './FurniturePrimitives.vue'

defineProps<{
  /** Y верхней плоскости основания. */
  anchorY: number
}>()

/** Три коробки в ряд по X, без пересечений, один цвет картона. */
const pieces: FurniturePieceSpec[] = [
  { position: [-0.65, 0.22, 0], size: [0.44, 0.44, 0.44], color: CARDBOARD_BOX_COLOR },
  { position: [0, 0.18, 0], size: [0.36, 0.36, 0.36], color: CARDBOARD_BOX_COLOR },
  { position: [0.65, 0.14, 0], size: [0.28, 0.28, 0.28], color: CARDBOARD_BOX_COLOR },
]
</script>

<template>
  <FurniturePrimitives
    :anchor-y="anchorY"
    :pieces="pieces"
  />
</template>
