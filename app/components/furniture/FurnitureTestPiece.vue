<script setup lang="ts">
import FurniturePrimitives, { type FurniturePieceSpec } from './FurniturePrimitives.vue'

defineProps<{
  /** Y верхней плоскости основания. */
  anchorY: number
}>()

const pieces: FurniturePieceSpec[] = [
  { position: [0, 0.25, 0], size: [0.9, 0.5, 0.55], color: '#8b7355' },
  { position: [-0.45, 0.18, 0.35], size: [0.35, 0.36, 0.35], color: '#6d8f71' },
  { position: [0.5, 0.14, -0.3], size: [0.28, 0.28, 0.28], color: '#9a8b7a' },
]
</script>

<template>
  <FurniturePrimitives
    :anchor-y="anchorY"
    :pieces="pieces"
  />
</template>
